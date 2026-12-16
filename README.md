# Apartment Thread

> Local-first Matter-over-Thread smart home automation system tailored for Indian apartments.

`ApartmentThread` is a zero-cloud, pattern-based home automation deployment architecture. It replaces brittle cloud apps (Tuya/SmartLife) with a resilient, 100% local mesh that suffers zero degradation when internet fiber drops, while preserving standard 24/7 mechanical rocker switch overrides in Indian modular switchboards.

---

## Core Principles

1. **100% Local-First / Zero Cloud:** Every automation, thread route, and sensor report runs strictly inside the home LAN.
2. **Decentralized In-Wall Actuation:** Room switchboards use Tinxy 4+1 modular switch plates with fan speed controllers, keeping manual mechanical switches fully operational even if the server is offline.
3. **Low-Power Matter-over-Thread Sensing:** Custom low-voltage sensors (Sentinel 24GHz mmWave radar, magnetic reed switches) communicate over IEEE 802.15.4 Thread mesh to an OpenThread Border Router (ESP32-H2) hosted on a Radxa Zero 3E SBC running Home Assistant in Docker.

---

## Engineering Wiki & Deployment Divisions

The documentation is organized into two independent divisions so standalone setups do not mix with the Home Assistant server wiki:

### 1. Home Assistant Automation ([`hass/`](hass/))

* **[Wiki Index & Architecture](hass/index.html)** — System architecture overview and design principles.
* **[Room Patterns & Requirements](hass/rooms.html)** — Behavior specifications, hallway timers, presence sensing, and state transitions.
* **Hardware Components:**
  * [Host Server (`SRV-1`)](hass/server.html) — Radxa Zero 3E SBC, Armbian, and Docker runtime.
  * [Thread Border Router (`BR-1`)](hass/thread-router.html) — M5Stack ESP32-H2 802.15.4 radio on 3.3V UART2.
  * [Presence Sensor (`PS-1`)](hass/sensor.html) — Sentinel 24GHz mmWave radar (LD2410S + XIAO nRF52840).
  * [Modular Switch Plates (`SW-1`)](hass/switch.html) — In-wall Tinxy 4+1 retrofits with fan regulators.
* **[Bill of Materials (BOM)](hass/bom.html)** — Complete parts list, pricing, and component procurement links.
* **[Installation Guide](hass/install.html)** — 5-stage sequential physical build, flashing, and commissioning instructions.
* **[Sensing Reference](hass/sensing.html)** — mmWave radar wave propagation, enclosure tuning, and radar vs. PIR physics.

### 2. Standalone Setups ([`standalone/`](standalone/))

* **[Calling Bell & Talking Clock](standalone/index.html)** — Local-only ESP-12F + PCF8563 + PAM8403 + 433 MHz calling bell and talking clock, independent of Home Assistant.
* **[Door Contact Sensor (`DS-1`)](standalone/door-sensor.html)** — Standalone door contact sensor guide (hardwired reed switch or Matter-over-Thread), independent of Home Assistant.

---

## License

[MIT](hass/LICENSE.md)
