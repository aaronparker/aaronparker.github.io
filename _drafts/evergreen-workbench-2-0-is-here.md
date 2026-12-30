---
layout: post
title: "Evergreen Workbench 2.0"
description: "Explore the completely redesigned Evergreen Workbench - a front-end to the Evergreen PowerShell module, simplifying Evergreen workflows and publishing packages to Microsoft Intune and Nerdio Manager."
permalink: "/evergreen-workbench-v2/"
categories:
  - Evergreen
tags:
  - PowerShell
  - Intune
  - Nerdio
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
related_posts:
  - 2026-06-08-evergreen-workbench-release.md
  - 2026-03-19-evergreen-workbench.md
---

- this unordered seed list will be replaced by the toc
{:toc}

The [Evergreen Workbench](https://eucpilots.com/evergreen/workbench) 1.0 was released earlier this year as a real front-end to the Evergreen PowerShell module, to simplify the administrator experience. It supports most Evergreen functions, including Evergreen Libraries, and provides a method of importing Win32 packages in Microsoft Intune and Nerdio Manager Shell Apps.

Version 2.0 is a complete re-write to provide better stability and streamlined workflows, while improving the underlying code and module organisation.

![The Evergreen Workbench 2.0 Apps page](/media/2026/12/workbench2.png)

## What changed in version 2.0?

The biggest change is under the hood. The Workbench now separates its Windows interface from a headless PowerShell API. The interface uses the same public commands that scripts can call for tasks such as finding applications, working with libraries, checking package definitions, and publishing packages.

The interface has also been reorganised. Apps and downloads now share a view, Definitions and Install are grouped under Packages, and Intune and Nerdio Manager each have their own publishing views. Longer-running work runs in background jobs, with progress and messages available in the Workbench.

The Workbench user interface has also been updated to better align to the Windows 11 Fluent UI. This version of the Workbench looks and feels just like a native Windows desktop application - it was important to me that the Workbench provides the user with a first-class UI experience while using it.

The Evergreen Workbench 2.0 **requires PowerShell 7.6 or later**. Windows PowerShell 5.1 and earlier PowerShell 7 releases are no longer supported.
{:.note}

## Requirements

The Windows Workbench has the following minimum requirements:

| Requirement | Minimum |
|---|---|
| Operating system | Windows 11 or Windows Server 2019 or later. Windows Server 2019 & 2022 will require the [Segoe Fluent Icons font](https://aka.ms/SegoeFluentIcons) |
| PowerShell | PowerShell 7.6 or later |
| Evergreen | Version 2603.2832.0 or later |

The Workbench uses Windows Presentation Foundation (WPF), so the desktop interface is Windows-only. You also need network access to the PowerShell Gallery to install the modules and to the relevant application sources when querying or downloading installers.

Evergreen is a required module dependency and is installed with EvergreenUI when you install from the PowerShell Gallery. The following modules are optional and are needed only for the corresponding packaging or provider workflows:

- `IntuneWin32App` for building Intune Win32 packages.
- `Microsoft.Graph.Authentication` for connecting to Microsoft Intune.
- `Az.Accounts`, `Az.Resources`, and `Az.Storage` for Azure resources used by Nerdio Manager publishing.

Publishing also requires access and appropriate permissions in your Intune tenant or Nerdio Manager environment. For Nerdio publishing, you'll need an Azure storage destination as well as a Nerdio API connection. Package definitions and Microsoft 365 Apps configuration files are separate from the Workbench module.

## Install and start the Workbench

Open PowerShell 7.6 or later on Windows and install the module from the [PowerShell Gallery](https://www.powershellgallery.com/packages/EvergreenUI/):

```powershell
Install-Module -Name EvergreenUI -Scope CurrentUser
```

Then import the module and start the Workbench:

```powershell
Import-Module -Name EvergreenUI
Start-EvergreenWorkbench
```

If you're upgrading from version 1, check `$PSVersionTable.PSVersion` in the session you're using. Starting Windows Terminal alone doesn't guarantee that the current tab is running the required version of PowerShell.

To install the optional modules for both Intune and Nerdio workflows, you can run:

```powershell
Install-Module -Name IntuneWin32App, Microsoft.Graph.Authentication, Az.Accounts, Az.Resources, Az.Storage -Scope CurrentUser
```

You don't need to install every optional module to browse applications or manage an Evergreen library. If you already have EvergreenUI installed, use your PowerShell package manager to update it and start a fresh PowerShell session before importing the updated version.

## Apps and downloads

The Apps view is where you'll find the applications supported by Evergreen. Search for an application, select it, and inspect the version and download metadata returned by Evergreen. The available properties vary between applications, so the grid and filters adapt to the selected application.

Filters support multiple values: selections within a property are combined with OR, while different properties are combined with AND. For example, you can select both x64 and ARM64 architectures and then narrow those results to a particular release channel.

You can save frequently used applications as favourites, choose which optional columns to display, and export the filtered results to CSV. Column choices are retained between sessions.

Downloads are now managed from the Apps view rather than a separate Download view. Add installers from one or more applications to the queue, choose a destination, and start the downloads. The queue shows progress and lets you remove individual entries or clear completed entries.

## Manage an Evergreen library

An [Evergreen library](https://eucpilots.com/evergreen/updatelibrary) stores application installers and their metadata in a local directory. The Library view lets you select an existing library, inspect its applications and downloaded artifacts, and run a library update to retrieve newer versions.

Select an application to see the versions recorded in its library inventory, including installer paths. You can open the corresponding folder directly from the Workbench.

**Version 2 also supports removing selected versions or an application from the library**. Removal is confirmed before it runs and targets recorded installer files, rather than indiscriminately deleting everything in the application folder. Review the selection before confirming: removing files from a library cannot be undone by the Workbench.

## Package definitions and local installation

The Packages view brings definitions and local installation together under two tabs. The **Definitions** tab loads and validates `App.json` package definitions, displays their details, and can update definitions with resolved application information. The [Evergreen packages repository](https://github.com/EUCPilots/evergreen-packages) contains definitions to get started with.

The **Install** tab checks definitions against the local machine and can resolve available application versions through Evergreen. Select the applications you want to install or update and review the confirmation before starting.

Architecture is part of that review. The definition's OS architecture requirements and the selected installer architecture affect whether an installation is allowed, blocked, or needs approval. Some installers may also need elevation, so use an appropriately elevated PowerShell session when your installation requires it.

The Install tab is useful for testing a definition before publishing it, or for installing a set of applications on a machine. It is not a required step before publishing a package.

Version 2.0.10 has a known issue where supported `Application.Filter` queries aren't consistently applied during artifact resolution. Version 2.1 fixes this; use a current release and verify the resolved installer, channel, and architecture before installing or publishing.
{:.note title="Artifact selection"}

## Publish Win32 apps to Microsoft Intune

The Intune view connects to your tenant and compares local definitions with Intune Win32 applications. The comparison shows the definition and resolved version alongside matching Intune apps. Select a definition to inspect details including architectures, assignments, and supersedence relationships.

Separate actions let you import an application for deployment or import an update for existing installations. The latter assigns the update as required to All Devices and includes a requirement intended to limit installation to devices where the application is already present.

The 2.0.10 implementation requires file or registry detection for that safeguard; MSI-only or script-only detection cannot establish it.

Review the confirmation carefully: it describes the selected applications, assignments, and supersedence actions. The Workbench checks versions and matches before publishing, and reports partial results if an operation does not complete. An uncertain provider outcome needs review rather than an automatic retry.

## Publish Shell Apps to Nerdio Manager

The Nerdio view brings together Azure and Nerdio API connections, Shell App definitions, and publishing. Connect to Azure and the Nerdio API, then select the resource group, storage account, and container used for packages.

Load your Shell App definitions and compare them with the connected Nerdio Manager environment. For supported Evergreen-backed definitions, the Workbench can create a Shell App or add a new version to an existing match. The publish confirmation shows the intended operations and destination before work starts.

The Workbench can also preview and prune older Shell App versions. The preview lists the versions to keep or delete, and deletion requires confirmation. If a publish or delete outcome is uncertain, review it in Nerdio before retrying; an automatic retry could duplicate or conflict with an operation that is still running.

## Microsoft 365 Apps

Both the Intune and Nerdio views include a Microsoft 365 Apps workflow. Load a folder containing Office Deployment Tool configuration XML, select a configuration, and review its summary before building or publishing a package.

The workflow displays information such as products, channel, deployment settings, and the Office version separately from the Office Deployment Tool version. Depending on the destination and action, it also needs an uninstall configuration and, for Nerdio builds, a Shell App definition and scripts.

The [Windows Workbench documentation](https://eucpilots.com/evergreen/workbench-desktop) describes the required files and provider setup.

## PowerShell without the window

The `EvergreenUI` module now exposes commands for Workbench workflows without starting the WPF interface. For example, you can query applications and inspect the properties available for filtering:

```powershell
Import-Module -Name EvergreenUI
$artifacts = Get-EwApp -Name MicrosoftEdge
Get-EwFilterableProperty -Artifact $artifacts
```

Other commands include `Get-EwLibrary` and `Update-EwLibrary` for libraries, `Get-EwDefinition` for package definitions, and provider commands for Intune and Nerdio. The [module documentation](https://github.com/EUCPilots/evergreen-ui#readme) lists the available workflows and their requirements.

Importing the module does not open the interface; `Start-EvergreenWorkbench` loads WPF when you need it.

## Settings and activity

The Workbench remembers settings such as folder paths, window state, the last viewed page, and the selected application. It follows the Windows light or dark theme and includes an activity log for following operations and investigating errors.

Settings are stored in `%APPDATA%\EvergreenWorkbench\settings.json`. Provider secrets and tokens are kept in process memory rather than saved in that settings file. The Workbench also includes actions to update Evergreen application data and clear its own cache; these are separate operations.

## The Evergreen Web Workbench

The [Evergreen Web Workbench](https://eucpilots.com/workbench/) is a separate browser-based edition. It remains a useful place to search Evergreen application data, inspect download URLs, and copy a PowerShell command without installing the desktop module. It doesn't provide the desktop Workbench's library management, local installation, or publishing workflows.

The Evergreen Web Workbench has also had a UI refresh to better align to Fluent UI

![The Evergreen Web Workbench running as a progressive web app on macOS](/media/2026/12/web-workbench.png)

## Getting started

Start with the Apps view to explore what Evergreen returns for the applications you manage. If you want to build or publish packages, review the [package definitions](https://github.com/EUCPilots/evergreen-packages), configure the relevant provider, and test the workflow with a suitable test application and destination first.

The source is available in the [EvergreenUI repository](https://github.com/EUCPilots/evergreen-ui), along with the [changelog](https://github.com/EUCPilots/evergreen-ui/blob/main/CHANGELOG.md) for fixes and changes after 2.0.
