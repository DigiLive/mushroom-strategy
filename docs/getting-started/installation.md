# 🚀 Installation

## ⚙️ Prerequisites

Mushroom dashboard strategy and dependencies are available in Home Assistant's Marketplace.

1. Open the Marketplace in Home Assistant (under Settings).
2. At the top, search for the package you want to install and select it.
3. Click `install` twice to download the package.
4. If asked to reload your browser, click `reload` to apply the changes.

You need to install the following packages before you can use this strategy.  
Clicking the badges below will take you directly to the marketplace page of the package.

| Package                       | Marketplace                                                                                   |
| ----------------------------- | ----------------------------------------------------------------------------------------------|
| Lovelace Mushroom             | [![Open at your Home Assistant instance.][marketplaceBadge]][mushroomUrl]{: target="_blank"}  |
| Mini graph Card               | [![Open at your Home Assistant instance.][marketplaceBadge]][miniGraphUrl]{: target="_blank"} |
| Stateful Scenes<br>(Optional) | [![Open at your Home Assistant instance.][marketplaceBadge]][scenesUrl]{: target="_blank"}    |

## 🛠️ Dashboard Installation

If you meet all the prerequisites, click the badge below to install the strategy.

[![Open at your Home Assistant instance.][marketplaceBadge]][strategyUrl]{: target="_blank"}

## 🛠️ Local Installation

Please install the strategy from the Marketplace as described above.  
If you require testing a custom build for debug purposes, follow these steps:

1. Build the strategy with `npm run build` or `npm run build:dev`.
2. Copy the build file(s) to folder `<your-hass-directory>/www/community/mushroom-strategy`.
3. If file `mushroom-strategy.js.gz` exists in that folder, rename or delete it.

!!! note

    Refresh the cache of the client you use to access Home Assistant.
    See the [FAQ](../faq.md) for instructions on desktop browsers.

## 🔄 Updating

By default, Home Assistant will notify you when an update of the strategy is available.  
You can update the strategy by going to `Settings` found at the bottom of the sidebar.

!!! tip

    You can enable notifications of pre-releases.

    * Go to `Settings` > `Devices & services` > `Entities`.
    * Search for `Mushroom Dashboard` and switch on the `Pre-release` entity.

<!-- References -->

[marketplaceBadge]: https://img.shields.io/badge/Open%20Marketplace-%2318BCF2?logo=homeassistant&logoColor=%23FFFFFF&labelColor=%2318BCF2

[mushroomUrl]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=piitaya&repository=lovelace-mushroom&category=plugin

[miniGraphUrl]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=kalkih&repository=mini-graph-card&category=plugin

[strategyUrl]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=DigiLive&repository=mushroom-strategy&category=plugin

[scenesUrl]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=hugobloem&repository=stateful_scenes&category=integration
