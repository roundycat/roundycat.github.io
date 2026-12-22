---
title: "Nongjian: Satellite and Weather Data to Support Agricultural Disaster Loss Assessment"
summary: "A platform for agricultural disaster insurance that reads damage from satellite imagery and weather data before field inspections and produces review materials. The team has a working prototype from parcel lookup to report output, won the Top Excellence Award in the Idea Planning category at the 2026 Yeongcheon City Public Data and AI Startup Competition, and was selected for the Ministry of Education's Promising Student Startup Team 300+."
context: "Student startup team"
links:
  - label: "Website"
    href: https://nongjian-web.vercel.app
---

In agricultural disaster insurance, when a disaster occurs, claim intake, an on-site check, loss assessment and document review follow in order. When a disaster spreads over a wide area, processing is delayed for a long time. Only part of a large area of farmland is examined as a sample and the total loss is estimated from it. The result can also differ depending on when the inspection was done and who did it. Nongjian is a service that, before anyone goes to the site, first reads the damage from publicly available satellite imagery and weather data and produces review materials, in order to concentrate field inspections where they are really needed. It is meant as a tool that supports field inspections, not one that replaces them.

## What was built

It is a prototype that works as one flow, from choosing a parcel to outputting review materials.

1. Parcel lookup: finds the parcel by address, lot number or coordinates, and cross-checks the parcel information from FarmMap (a government electronic map of farmland) and VWorld (a government spatial information platform) to decide which farmland to analyze.
2. Data collection: collects Sentinel-2 satellite imagery and ERA5-Land weather data automatically via API.
3. Damage reading: calculates the damaged area, damage type and confidence from the change in NDVI and NDWI and from an image segmentation model.
4. Report: outputs the reading results and the basis for them as review materials that support loss assessment.

The team is also building a mobile app (Expo, React Native) where farmers report damage and submit photos.

## Results

- June 2026: Top Excellence Award in the Idea Planning category at the Yeongcheon City Public Data and AI Startup Competition
- 2026: selected for the Growth Track of the Ministry of Education's Promising Student Startup Team 300+
- October 2026: patent application for a system and method for evaluating the reliability of on-site evidence imagery through cross-validation with satellite and weather observation data (joint invention)

## Current status

The team is looking for local governments, insurers and data partner organizations to run a PoC with.
