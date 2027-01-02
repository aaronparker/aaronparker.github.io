---
layout: post
title: Restoring Microsoft Intune After a Tenant Expiry
description: 'Troubleshooting Intune HTTP 401 errors, disabled enterprise applications, Windows 11 OOBE enrolment failures, and Microsoft Entra authentication errors after restoring an expired Microsoft 365 subscription.'
permalink: "/restore-intune-tenant-expiry/"
categories:
  - Microsoft
image:
  path: "/assets/img/workbench/image.jpg"
  width: 1920
  height: 1005
  srcset:
    1920w: "/assets/img/workbench/image.jpg"
    960w: "/assets/img/workbench/image@0,5x.jpg"
    480w: "/assets/img/workbench/image@0,25x.jpg"
  attribution:
    photographer:     "Hal Gatewood"
    photographer_url: "https://unsplash.com/@halacious"
    source:           "Unsplash"
    source_url:       "https://unsplash.com/photos/black-and-yellow-rotary-tool-v7WyjiyXNr4"
comments: true
date: 2026-12-12 10:00 +1000
---

- this unordered seed list will be replaced by the toc
{:toc}

## Introduction

If finally came to pass - my Microsoft 365 lab tenant licensing expired and all Microsoft 365 services including Intune were deactivated.
I've been able to active a new Microsoft 365 E5 trial subscription, which has activated everything (although all the data is now gone). 

However, Microsoft Intune wasn't working.

Initially, the Intune admin centre returned an HTTP 401 error, indicating that my account didn't have permission to access the service.

After resolving that problem, I discovered that Windows 11 devices couldn't enrol in Intune during the Out-of-Box Experience (OOBE). Enrolment failed with several different authentication errors.

The underlying issue was that **multiple Microsoft Intune enterprise applications remained disabled in Microsoft Entra ID, despite the replacement Microsoft 365 subscription being active and its Intune service plans being successfully provisioned**.

Resolving the problem required identifying and re-enabling the affected service principals.

This article documents the troubleshooting process, including the Microsoft Graph PowerShell commands used to identify the problems and restore Intune functionality.

## The environment

The affected environment was an existing Microsoft 365 tenant with the following characteristics:

- The previous Microsoft 365 subscription had expired.
- A new Microsoft 365 E5 (no Teams) trial subscription had been activated.
- Microsoft Entra ID and Exchange Online were accessible.
- Microsoft Intune was included in the replacement subscription.
- The enrolling user had an assigned Intune licence.
- Windows 11 devices were being enrolled through OOBE.

Although the Microsoft 365 subscription was active, Intune administration and device enrolment weren't functioning correctly.

The troubleshooting ultimately identified eight disabled Intune-related enterprise applications.

## Issue 1: Intune admin centre returns HTTP 401

The first symptom appeared when accessing the Microsoft Intune admin centre at https://intune.microsoft.com.

The portal displayed:

```json
{
  "sessionId": "71456d479a164bea9ccd02c8f243a2a7",
  "subscriptionId": "",
  "resourceGroup": "",
  "errorCode": "401",
  "resourceName": "",
  "details": "No Permission"
}
```

The error suggested an administrative permissions problem.

However, I was using an account with the Global Administrator role, and other Microsoft 365 administration portals were accessible.

Rather than immediately investigating Intune role-based access control (RBAC), I started by checking whether the new subscription had successfully provisioned the required Intune services.

## Checking Microsoft Intune licensing

Microsoft Graph PowerShell provides access to subscription and service plan information through the `Get-MgSubscribedSku` cmdlet.

First, connect to Microsoft Graph:

```powershell
Connect-MgGraph -Scopes "Organization.Read.All"
```

Then retrieve the Intune-related service plans:

```powershell
Get-MgSubscribedSku |
    Select-Object SkuPartNumber, CapabilityStatus,
        ConsumedUnits,
        @{
            Name = "ServicePlans"
            Expression = {
                $_.ServicePlans |
                    Where-Object ServicePlanName -match "INTUNE" |
                    Select-Object ServicePlanName, ProvisioningStatus
            }
        }
```

The output showed several Intune service plans:

```text
ServicePlanName   ProvisioningStatus
---------------   ------------------
Intune-MAMTunnel  Success
Intune-EPM        Success
Intune_ServiceNow Success
INTUNE_P2         Success
Intune_AdvancedEA Success
INTUNE_O365       PendingActivation
INTUNE_A          Success
```

Most service plans reported `Success`, including the core Intune service plan, `INTUNE_A`.

However, `INTUNE_O365` reported `PendingActivation`.

At this point, I couldn't establish whether that provisioning state was related to the access failure.

### Identifying the subscription

To determine which subscription provided the Intune service plans, I used the following command:

```powershell
Get-MgSubscribedSku | ForEach-Object {
    $sku = $_

    $sku.ServicePlans |
        Where-Object ServicePlanName -match "INTUNE" |
        ForEach-Object {
            [PSCustomObject]@{
                SKU                = $sku.SkuPartNumber
                SKUStatus          = $sku.CapabilityStatus
                ServicePlan        = $_.ServicePlanName
                ProvisioningStatus = $_.ProvisioningStatus
            }
        }
} | Format-Table -AutoSize
```

This confirmed that all the reported Intune service plans belonged to the new Microsoft 365 E5 (no Teams) subscription.

The subscription itself reported `Enabled`.

Consequently, the tenant had an active Microsoft 365 subscription containing Intune, and the core Intune service plan was successfully provisioned.

The next step was to test Intune independently of the administration portal.

## Testing Intune with Microsoft Graph

Microsoft Graph exposes Intune device management information through the `/deviceManagement` endpoints.

I connected using a delegated permission to read managed devices:

```powershell
Connect-MgGraph -Scopes `
    "DeviceManagementManagedDevices.Read.All"
```

Then queried the managed devices endpoint:

```powershell
Invoke-MgGraphRequest -Method GET `
    -Uri "https://graph.microsoft.com/v1.0/deviceManagement/managedDevices"
```

Instead of returning a collection of devices, Microsoft Graph returned:

```text
HTTP/2.0 400 Bad Request
Content-Type: application/json
```

The response contained the following authentication error:

```text
AADSTS500014: The service principal for resource
'0000000a-0000-0000-c000-000000000000' is disabled.
```

The full error explained that a subscription within the tenant might have lapsed, or an administrator might have disabled the application, preventing authentication tokens from being issued.

This was the first significant breakthrough.

The Intune portal's generic `No Permission` message concealed a more specific Microsoft Entra authentication problem.

**The service principal associated with Microsoft Intune was disabled.**

## Understanding the disabled service principal

Microsoft Entra ID represents applications and services through service principal objects.

A service principal contains tenant-specific configuration for an application, including whether it is enabled.

The `AccountEnabled` property controls whether the service principal is enabled for sign-in.

When this property is `False`, authentication tokens cannot be issued for that service principal.

In this case, the resource identified by the authentication error was:

```text
0000000a-0000-0000-c000-000000000000
```

This application ID is associated with Microsoft Intune.

Although the replacement Microsoft 365 subscription was active, the corresponding service principal remained disabled.

### Checking the service principal

Connect to Microsoft Graph:

```powershell
Connect-MgGraph -Scopes "Application.Read.All"
```

Retrieve the service principal:

```powershell
$appId = "0000000a-0000-0000-c000-000000000000"

Get-MgServicePrincipal -Filter "appId eq '$appId'" `
    -Property Id,AppId,DisplayName,AccountEnabled,DisabledByMicrosoftStatus |
    Select-Object Id,AppId,DisplayName,AccountEnabled,DisabledByMicrosoftStatus
```

The important properties are:

| Property | Purpose |
|---|---|
| `Id` | Tenant-specific service principal object ID |
| `AppId` | Application identifier |
| `DisplayName` | Application display name |
| `AccountEnabled` | Whether the service principal is enabled |
| `DisabledByMicrosoftStatus` | Whether Microsoft has disabled the application |

A value of `False` for `AccountEnabled` indicates that the service principal is disabled within the tenant.

Administrators should also check `DisabledByMicrosoftStatus` before making changes. A Microsoft-enforced disablement requires a different investigation and cannot be overridden simply by changing `AccountEnabled`.

## Resolution 1: Re-enable Microsoft Intune

Having identified the disabled Intune service principal, I connected with permission to update enterprise applications:

```powershell
Connect-MgGraph -Scopes "Application.ReadWrite.All"
```

Then retrieved the service principal:

```powershell
$appId = "0000000a-0000-0000-c000-000000000000"

$sp = Get-MgServicePrincipal -Filter "appId eq '$appId'"
```

Finally, I re-enabled it:

```powershell
Update-MgServicePrincipal -ServicePrincipalId $sp.Id `
    -AccountEnabled:$true
```

The command completed successfully.

After refreshing the Microsoft Intune admin centre, the portal was accessible again.

This confirmed that the disabled Intune service principal was responsible for the HTTP 401 access failure.

However, restoring access to the administration portal didn't mean that device enrolment was working.

## Issue 2: Windows 11 OOBE fails with an invalid resource error

After restoring the Intune admin centre, I attempted to enrol a Windows 11 device through OOBE.

The device successfully reached the Microsoft Entra authentication process, but enrolment failed with an `invalid_resource` error.

The error identified another disabled resource:

```text
The service principal for resource
'https://fenrollment.manage.microsoft.com/'
is disabled.
```

This was similar to the earlier Intune portal problem, but the affected resource was different.

The original error concerned the Microsoft Intune management service.

This error concerned the Intune enrolment service.

### Identifying Microsoft Intune Enrollment

The affected enterprise application was **Microsoft Intune Enrollment**.

Like the original Microsoft Intune service principal, this application was disabled in Microsoft Entra ID.

I re-enabled Microsoft Intune Enrollment using its enterprise application configuration.

After making this change, Windows 11 OOBE progressed beyond the previous `invalid_resource` error.

However, enrolment still wasn't successful.

## Issue 3: Windows OOBE fails with invalid_client

The next enrolment attempt progressed further.

After authenticating, Windows displayed:

```text
Looks like we can't connect to the URL for your
organization's MDM terms of use.

Try again, or contact your system administrator
with the problem information from this page.
```

The additional error information was:

```text
Error: invalid_client
Error subcode:
Description: failed%20to%20authenticate%20user
```

Unlike the previous error, this message didn't identify a specific disabled service principal.

I checked the following:

- The enrolling user had an assigned Intune licence.
- The Microsoft 365 E5 subscription was active.
- The core Intune service plan was provisioned.
- Microsoft Intune was enabled.
- Microsoft Intune Enrollment was enabled.

I also investigated the Microsoft Entra sign-in logs.

However, there were no corresponding failed OOBE authentication events available to identify another affected resource.

The error therefore required further investigation.

## Investigating Windows MDM configuration

The `invalid_client` error appeared during the Windows MDM enrolment process.

Microsoft documents several prerequisites for automatic Windows enrolment, including:

- A valid Intune subscription.
- Appropriate user licensing.
- An MDM user scope that includes the enrolling user.
- Correct MDM discovery and enrolment configuration.

These settings can be reviewed in:

**Microsoft Intune admin centre > Devices > Enrollment > Windows > Automatic Enrollment**

The MDM user scope determines which users are eligible for automatic enrolment.

The MDM terms of use, discovery and compliance URLs should use Microsoft's default values unless there is a documented requirement for a different configuration.

The documented Intune MDM discovery endpoint is:

```text
https://enrollment.manage.microsoft.com/enrollmentserver/discovery.svc
```

Given the previous disabled service principals, I also investigated whether other Intune-related enterprise applications remained disabled.

## Issue 4: Six additional Intune service principals were disabled

Using Microsoft Graph PowerShell, I queried the tenant for disabled service principals whose display names contained `Intune`.

```powershell
Connect-MgGraph -Scopes "Application.Read.All"

Get-MgServicePrincipal -All `
    -Property Id,AppId,DisplayName,AccountEnabled,DisabledByMicrosoftStatus |
    Where-Object {
        $_.DisplayName -match "Intune" -and
        $_.AccountEnabled -eq $false
    } |
    Select-Object DisplayName,AppId,Id,AccountEnabled,DisabledByMicrosoftStatus
```

The results identified six additional disabled Intune-related service principals.

| Enterprise application | Application ID |
|---|---|
| Microsoft Intune Service Discovery | `9cb77803-d937-493e-9a3b-4b49de3f5a74` |
| Microsoft Intune AndroidSync | `d8877f27-09c0-43aa-8113-40151dae8b14` |
| Microsoft Intune IW Service | `b8066b99-6e67-41be-abfa-75db1a2c8809` |
| Microsoft Intune Web Company Portal | `74bcdadc-2fdc-4bb3-8459-76d06952a0e9` |
| Intune DeviceCheckIn ConfidentialClient | `4c1a3aed-b389-4824-99b0-514c07906851` |
| Microsoft Intune API | `c161e42e-d4df-4a3d-9b42-e7a3c31f59d4` |

All six reported:

```text
AccountEnabled : False
DisabledByMicrosoftStatus :
```

The blank `DisabledByMicrosoftStatus` values did not indicate a Microsoft-enforced disablement.

At this point, the tenant had exhibited several related problems:

1. Microsoft Intune was disabled.
2. Microsoft Intune Enrollment was disabled.
3. Six additional Intune-related service principals were disabled.
4. Windows 11 OOBE continued to fail during enrolment.

This suggested a broader problem with the state of Intune-related service principals following the subscription expiry.

However, the exact mechanism that caused these applications to become disabled wasn't independently established.

## Issue 5: Intune CNAME validation reports an error

During troubleshooting, I also noticed that the Intune admin centre reported a CNAME validation failure for the tenant's domain:

```text
cloud.stealthpuppy.com
```

The error was:

```text
CNAME for cloud.stealthpuppy.com
not configured or configured incorrectly.
```

However, the Microsoft 365 admin centre reported that the domain's DNS records were configured correctly.

The records were:

| DNS record | Target |
|---|---|
| `enterpriseenrollment.cloud.stealthpuppy.com` | `enterpriseenrollment-s.manage.microsoft.com` |
| `enterpriseregistration.cloud.stealthpuppy.com` | `enterpriseregistration.windows.net` |

Both records matched Microsoft's documented configuration for Windows enrolment and device registration.

The Microsoft 365 admin centre reported their status as `OK`.

### Verifying DNS independently

The records can be checked using PowerShell:

```powershell
Resolve-DnsName enterpriseenrollment.cloud.stealthpuppy.com `
    -Type CNAME -Server 1.1.1.1

Resolve-DnsName enterpriseregistration.cloud.stealthpuppy.com `
    -Type CNAME -Server 1.1.1.1
```

Microsoft documents `enterpriseenrollment-s.manage.microsoft.com` as the preferred target for Intune enrolment discovery.

Importantly, Microsoft also states that CNAME records aren't required when Windows devices use automatic MDM enrolment because the MDM server is configured automatically.

Consequently, I didn't treat the Intune CNAME validation failure as the confirmed cause of the OOBE authentication problem.

The discrepancy between the Microsoft 365 and Intune validators remained a separate observation.

## Resolution 2: Re-enable the remaining Intune service principals

With six additional disabled Intune-related service principals identified, I used Microsoft Graph PowerShell to restore their tenant-local sign-in configuration.

Microsoft normally manages its first-party service principals, so this type of change should be approached carefully.

Before re-enabling an application, administrators should confirm that:

- The tenant has an active subscription providing the required service.
- The application isn't intentionally disabled.
- The application isn't subject to Microsoft-enforced disablement.
- The service principal identity has been verified.

The following script targets only the six service principals identified during this investigation.

It supports `-WhatIf`, skips applications that are already enabled, validates application identities and verifies the result of each update.

### PowerShell script

```powershell
#Requires -Modules Microsoft.Graph.Authentication, Microsoft.Graph.Applications

[CmdletBinding(SupportsShouldProcess = $true)]
param()

$ErrorActionPreference = "Stop"

$servicePrincipals = @(
    @{
        Name  = "Microsoft Intune Service Discovery"
        AppId = "9cb77803-d937-493e-9a3b-4b49de3f5a74"
    },
    @{
        Name  = "Microsoft Intune AndroidSync"
        AppId = "d8877f27-09c0-43aa-8113-40151dae8b14"
    },
    @{
        Name  = "Microsoft Intune IW Service"
        AppId = "b8066b99-6e67-41be-abfa-75db1a2c8809"
    },
    @{
        Name  = "Microsoft Intune Web Company Portal"
        AppId = "74bcdadc-2fdc-4bb3-8459-76d06952a0e9"
    },
    @{
        Name  = "Intune DeviceCheckIn ConfidentialClient"
        AppId = "4c1a3aed-b389-4824-99b0-514c07906851"
    },
    @{
        Name  = "Microsoft Intune API"
        AppId = "c161e42e-d4df-4a3d-9b42-e7a3c31f59d4"
    }
)

Connect-MgGraph -Scopes "Application.ReadWrite.All" -NoWelcome

$results = foreach ($app in $servicePrincipals) {

    try {
        $sp = @(
            Get-MgServicePrincipal `
                -Filter "appId eq '$($app.AppId)'" `
                -Property Id,AppId,DisplayName,AccountEnabled,DisabledByMicrosoftStatus
        )

        if ($sp.Count -ne 1) {
            throw "Expected one service principal; found $($sp.Count)."
        }

        $sp = $sp[0]

        if ($sp.DisplayName -ne $app.Name) {
            throw "Display name mismatch: $($sp.DisplayName)"
        }

        if ($sp.DisabledByMicrosoftStatus) {
            throw "Microsoft disablement: $($sp.DisabledByMicrosoftStatus)"
        }

        if ($sp.AccountEnabled -eq $true) {
            $status = "Already enabled"
        }
        elseif ($PSCmdlet.ShouldProcess(
            $sp.DisplayName,
            "Enable service principal"
        )) {
            Update-MgServicePrincipal `
                -ServicePrincipalId $sp.Id `
                -AccountEnabled:$true

            $updated = Get-MgServicePrincipal `
                -ServicePrincipalId $sp.Id `
                -Property AccountEnabled

            if ($updated.AccountEnabled -eq $true) {
                $status = "Enabled successfully"
            }
            else {
                throw "Service principal remains disabled."
            }
        }
        else {
            $status = "Skipped (WhatIf)"
        }

        [PSCustomObject]@{
            DisplayName = $sp.DisplayName
            AppId       = $sp.AppId
            Status      = $status
        }
    }
    catch {
        [PSCustomObject]@{
            DisplayName = $app.Name
            AppId       = $app.AppId
            Status      = "Failed: $($_.Exception.Message)"
        }
    }
}

$results | Format-Table -AutoSize
```

### Preview the changes

Save the script as `Enable-IntuneServicePrincipals.ps1`.

To preview the changes without modifying the tenant:

```powershell
.\Enable-IntuneServicePrincipals.ps1 -WhatIf
```

### Apply the changes

To enable the identified service principals:

```powershell
.\Enable-IntuneServicePrincipals.ps1
```

The script reports whether each application was successfully enabled, was already enabled, or encountered an error.

This is a targeted recovery script for the applications identified in this tenant, not a recommendation to enable every disabled Microsoft enterprise application.

## Resolution 3: Windows 11 OOBE succeeds

After re-enabling the six remaining Intune-related service principals, I retried Windows 11 OOBE.

**The enrolment process was now working.**

The previous errors were no longer preventing OOBE from progressing:

```text
invalid_resource
```

```text
invalid_client
failed to authenticate user
```

This was the final step in restoring the observed Intune administration and Windows enrolment functionality.

It's important to distinguish the confirmed result from the precise cause.

Re-enabling the six applications as a group was followed by successful OOBE operation.

However, I didn't isolate the applications individually to determine which one was responsible for the final `invalid_client` failure.

Therefore, I can't conclude that all six applications were required for Windows 11 enrolment.

What I can confirm is that restoring the identified Intune-related service principals resolved the remaining OOBE problem in this tenant.

## Complete troubleshooting summary

The recovery involved several distinct issues.

| Stage | Symptom | Finding | Resolution |
|---|---|---|---|
| 1 | Intune portal HTTP 401 | Microsoft Intune service principal disabled | Re-enabled Microsoft Intune |
| 2 | Windows OOBE `invalid_resource` | Microsoft Intune Enrollment disabled | Re-enabled Microsoft Intune Enrollment |
| 3 | Windows OOBE `invalid_client` | Six additional Intune-related service principals disabled | Re-enabled the identified applications |
| 4 | Intune CNAME validation failure | Microsoft 365 reported the documented DNS records as valid | Investigated separately; not established as the cause |
| 5 | Windows OOBE retest | Previous enrolment errors no longer blocked OOBE | OOBE working |

The central problem was not missing Microsoft 365 licensing.

The replacement E5 subscription was active, the user had an Intune licence, and the core Intune service plan was successfully provisioned.

Instead, multiple service principals required for Intune-related functionality remained disabled.

## Recommendations for administrators

If you're restoring a Microsoft 365 tenant following subscription expiry, I recommend validating more than just subscription status.

### Verify service licensing

Confirm that:

- The replacement subscription is active.
- The subscription includes Microsoft Intune.
- The core Intune service plan is successfully provisioned.
- Users enrolling devices have appropriate licences.

### Verify Intune administration

Open the Microsoft Intune admin centre and confirm that administrative functions are available.

If the portal returns HTTP 401, investigate the underlying authentication failure before assuming it's an RBAC issue.

### Test Microsoft Graph

Query an Intune endpoint:

```powershell
Connect-MgGraph -Scopes `
    "DeviceManagementManagedDevices.Read.All"

Invoke-MgGraphRequest -Method GET `
    -Uri "https://graph.microsoft.com/v1.0/deviceManagement/managedDevices"
```

Inspect the response body for Microsoft Entra authentication errors such as `AADSTS500014`.

### Inspect relevant service principals

Use Microsoft Graph to check the status of the application identified by the authentication error.

For example:

```powershell
Connect-MgGraph -Scopes "Application.Read.All"

$appId = "0000000a-0000-0000-c000-000000000000"

Get-MgServicePrincipal -Filter "appId eq '$appId'" `
    -Property Id,DisplayName,AccountEnabled,DisabledByMicrosoftStatus |
    Select-Object Id,DisplayName,AccountEnabled,DisabledByMicrosoftStatus
```

Don't assume that every disabled application should be enabled.

### Test Windows enrolment separately

Successful access to the Intune administration portal doesn't guarantee that Windows enrolment is functioning.

Test enrolment through an appropriate Windows provisioning method, such as OOBE or Windows Autopilot.

If enrolment fails, inspect the error details for resource identifiers and authentication failures.

### Verify device management after enrolment

Once enrolment succeeds, confirm that the device:

- Appears in the Intune admin centre.
- Successfully checks in.
- Receives assigned configuration policies.
- Reports compliance information.
- Can synchronise with Intune.

These checks help establish that device management is operational, rather than merely confirming that the enrolment interface completed successfully.

## Key lessons

### Subscription activation and service principal state are separate

An active Microsoft 365 subscription doesn't necessarily establish that every service principal associated with its services is enabled.

In this case, the Intune service plans were provisioned, but multiple Intune enterprise applications remained disabled.

### Generic portal errors can conceal specific authentication failures

The initial HTTP 401 error suggested insufficient administrative permissions.

Microsoft Graph exposed the underlying disabled service principal through `AADSTS500014`.

This significantly narrowed the investigation.

### Intune administration and enrolment must be tested independently

Restoring the Microsoft Intune enterprise application fixed the administration portal.

However, Windows 11 OOBE still failed because additional Intune-related applications were disabled.

Both administrative access and device enrolment required validation.

### Not every enrolment error identifies the affected application

The `invalid_resource` error identified a disabled enrolment endpoint.

The subsequent `invalid_client` error didn't identify a specific service principal, and there were no corresponding failed OOBE sign-in events available during troubleshooting.

In that situation, inspecting the tenant's service principal configuration helped identify additional problems.

### CNAME validation isn't necessarily the cause of enrolment failure

The Intune CNAME validator reported an error even though the Microsoft 365 admin centre reported that the documented DNS records were correct.

Microsoft also documents that CNAME configuration isn't required for Windows automatic MDM enrolment.

Consequently, the DNS validation discrepancy wasn't treated as the confirmed cause of the authentication failures.

## Conclusion

Restoring an expired Microsoft 365 subscription can involve more than activating replacement licences.

In this case, a new Microsoft 365 E5 subscription restored access to Microsoft Entra ID and Exchange Online, but Microsoft Intune remained inaccessible.

The initial HTTP 401 error was caused by a disabled Microsoft Intune service principal.

After restoring that application, Windows 11 OOBE revealed additional problems involving Microsoft Intune Enrollment and six other disabled Intune-related service principals.

Re-enabling the affected applications restored the Intune administration portal and allowed Windows 11 OOBE to work again.

The most important lesson from this investigation is:

**When Microsoft Intune remains inaccessible or device enrolment fails after restoring an expired Microsoft 365 subscription, investigate the state of the relevant Microsoft Entra service principals as well as the subscription and service plan configuration.**

An active licence and a successfully provisioned service plan don't necessarily mean that all the service identities required by Intune are operational.

## References

- [Microsoft Intune licensing](https://learn.microsoft.com/en-us/intune/fundamentals/licensing)
- [Assign Microsoft Intune licences](https://learn.microsoft.com/en-us/intune/fundamentals/assign-licenses)
- *A potentially unsafe link has been removed*
- *A potentially unsafe link has been removed*
- *A potentially unsafe link has been removed*
- *A potentially unsafe link has been removed*
- [Microsoft Entra enterprise application properties](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/application-properties)
- [Disable or restore user sign-in for an enterprise application](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/disable-user-sign-in-portal)
- [Configure Windows automatic MDM enrolment](https://learn.microsoft.com/en-us/intune/device-enrollment/windows/enable-automatic-mdm)
- [Enable Intune enrolment server autodiscovery](https://learn.microsoft.com/en-us/intune/device-enrollment/windows/create-cname-autodiscovery)
- [Diagnose Windows MDM enrolment failures](https://learn.microsoft.com/en-us/windows/client-management/mdm-diagnose-enrollment)
- [Troubleshoot Windows enrolment errors](https://learn.microsoft.com/en-us/troubleshoot/mem/intune/device-enrollment/troubleshoot-windows-enrollment-errors)
