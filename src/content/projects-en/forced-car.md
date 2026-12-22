---
title: "People Who Buy Cars Because There Is No Bus"
summary: "Using public data for Korea's 228 districts and 1,173 rural townships, our three-person team analyzed 'forced car dependence', in which people in rural areas with few buses end up owning many cars despite low incomes, and examined where 2026 national transport support goes. In rural counties, 97% of the per-capita benefit from the two national programs came from the fuel tax cut, and our models suggest that better public transit alone would barely reduce car ownership there."
context: "Entry in a data analysis contest held by The Hankyoreh and the Korea Safety Health Environment (SHE) Foundation"
team: "three-person team (Team YSA)"
links:
  - label: "Code and data"
    href: https://github.com/roundycat/forced-car-kr
  - label: "Analysis report (PDF, in Korean)"
    href: https://github.com/roundycat/forced-car-kr/blob/main/report/YSA_%EB%B6%84%EC%84%9D%EB%B3%B4%EA%B3%A0%EC%84%9C.pdf
---

In rural counties (gun) where the bus runs only a few times a day, people have no choice but to own a car even if their income is low. We used public data to find where these areas are, and calculated how much of the central government's two transport support programs for 2026, the fuel tax cut and Everyone's Card (a K-Pass transit fare refund option), reaches them. This is the work we submitted to the "Data Analysis Contest for Solving Transport Problems with AI" (2026), held by the newspaper The Hankyoreh and the Korea Safety Health Environment (SHE) Foundation.

## Data

We took 16 tables of public statistics, including vehicle registrations (Ministry of Land, Infrastructure and Transport), resident registration population and households (Ministry of the Interior and Safety), wage and salary income (National Tax Service), the number of bus runs by village (administrative ri; Census of Agriculture, Forestry and Fisheries) and access to everyday facilities (Korea Transport Institute), and matched them to 228 districts (si, gun and gu). We used matching rules to handle differences such as the summing of non-autonomous gu (administrative districts inside a large city) and the 2026 reorganization of Incheon's administrative districts, and confirmed with automated checks that 26,687,284 vehicles and a population of 51,082,431 match the national totals.

## Method

We set private passenger cars per household as the outcome variable, and used as public transit variables the access-time ratio of public transit to car for 10 types of everyday facilities and the share of villages where the bus runs fewer than 10 times a day. We controlled for income, the share of older residents, population density and other variables. We used XGBoost and TreeSHAP to see the shape of the relationship, and OLS and a province-level (si/do) fixed-effects model to check its size. We calculated with five models how much the prediction falls when only the public transit variables are changed, and took this as the transit gap's share.

## Results

Counties, where income is lowest, have the most vehicles. Private passenger cars and trucks per household (including the 1-ton trucks of rural areas) are 1.11 in counties and 0.80 in urban districts (gu). In counties, it takes 69 minutes by public transit and 20 minutes by car to reach everyday facilities.

![Scatter plot. Counties cluster in the upper left, where pay is low and vehicles are many. Urban districts spread widely from the 30 million won range to the 80 million won range in pay and mostly have fewer vehicles. The medians are 34.82 million won and 1.11 vehicles for counties, 38.64 million won and 1.07 for cities (si), and 40.86 million won and 0.80 for urban districts.](../projects/images/forced-car-income-cars.png)
*Gross pay per worker (tax year 2023) and private passenger cars and trucks per household (August 2026), by district. The diamonds are the medians for counties, cities (si) and urban districts, and the circles with a black outline are the 5 counties that have a township (myeon) in the 2026 pilot of AI-based demand-responsive transport. Labels in the figures are in Korean.*

There are 79 districts where the transit gap index (the mean of the two public transit variables after standardizing them) is above the national median and income is below the median, and 4.67 million people live in them. We divided these into 'forced ownership', the 51 districts where private passenger cars and trucks per household are at or above the national median, and 'mobility-vulnerable', the 28 districts below it.

![Two maps of the country's districts. In the left map, the access-time ratio is low in Seoul, Busan and Jeju and high in Gangwon, Chungbuk, Jeonbuk and Gyeongbuk. In the right map, good-transit areas cluster in the capital region and the metropolitan cities, and forced-ownership and mobility-vulnerable areas are spread across the provinces outside them.](../projects/images/forced-car-map.png)
*(가, left) Access-time ratio. It is the time to reach everyday facilities by public transit divided by the time by car. (나, right) Classification of areas. The classes are forced ownership (51 districts), mobility-vulnerable (28), affluent car dependence (34) and good transit (113), and the 2 registration outliers (Ongjin-gun in Incheon and Jung-gu in Busan) were left out of the analysis. The thick outlines are the 5 counties that have a pilot township.*

When the access-time ratio doubles, passenger cars per household are higher by 0.071 (p=0.004). In the SHAP curve the range where the ratio is 2–3 looks steep, but this range overlaps the point where Seoul and the areas outside Seoul divide, and the step model was no better than the log-linear model (p≥0.17), so we did not claim a clear threshold.

![Bar chart and scatter plot. On the left, the largest contribution shares are, in order, people per household 17.3%, share aged 65 or over 15.8%, population density 15.3% and access-time ratio 13.7%. On the right, the SHAP contribution of the access-time ratio rises steeply from around −0.1 cars near 2 times to around +0.02 cars near 3 times, and then flattens.](../projects/images/forced-car-shap.png)
*(가, left) Contribution share of each factor (based on mean absolute SHAP value). The two public transit variables (access-time ratio 13.7%, share of villages with low bus frequency 3.2%) add up to 17%. (나, right) SHAP contribution by access-time ratio. The vertical dotted line is 2.37 times, the highest value among Seoul's 25 urban districts.*

Even when only public transit conditions were raised to the level of the top 25% of the same type of district, passenger cars in counties fell by only 0.5–1.4% in every model.

![Bar chart by type of district. With training on the full data, the reduction in private passenger cars is 501,000 in urban districts, 185,000 in cities and 14,000 in counties.](../projects/images/forced-car-counterfactual.png)
*Reduction in the number of private passenger cars when only the public transit variables are changed to the level of the top 25% of the same type of district (model estimate). The bars are the mean of 15 XGBoost models, and the vertical lines are the 5–95% range. Filled bars are from training on the full data, and hollow bars are from training without Seoul (Seoul's 25 urban districts are counted as 0). The hatched bar at the far right is the case where, in the model trained on the full data, the public transit variables of counties are brought to the median of cities (si).*

The per-capita benefit of the two programs combined is 83,000 won in counties and 61,000 won in urban districts. The fuel tax cut is 97% of the county amount, and 71% for urban districts. In the fifth quintile, where the transit gap is largest, the per-capita benefit from the fuel tax cut is 2.2 times that of the first quintile, where it is smallest, and the per-capita national funding for Everyone's Card is one fifteenth of the first quintile's.

![Bar chart by transit gap quintile. The larger the gap, the larger the fuel tax cut benefit and the smaller the national funding for Everyone's Card.](../projects/images/forced-car-benefit.png)
*Annual benefit per resident by quintile of the transit gap index (estimate). The fifth quintile, where the transit gap is largest, has 82,000 won from the fuel tax cut and 1,400 won in national funding for Everyone's Card, and the first quintile, where it is smallest, has 38,000 won and 20,700 won. The number under each quintile name is the fuel tax cut's share of the two benefits combined. It is a different aggregation from the 97% and 71% in the text, which are split by counties and urban districts.*

Of the fuel tax cut benefit for private vehicles (estimated at 2.83 trillion won a year), 1% is 28.3 billion won, which is close to the 2025 budget of 26.6 billion won for the Rural Transport Model (a Ministry of Agriculture, Food and Rural Affairs program). We proposed moving this money to rural transport services, supporting first the 50 townships where 70% or more of villages are underserved by buses, and evaluating the effect with township-level difference-in-differences.

## Limitations

This is an area-level cross-sectional analysis, so it shows association, not causation. We also cannot rule out reverse causation, in which many cars reduce bus demand and routes are cut. The public transit indicators overlap strongly with population density (correlation −0.77 to −0.91), so we reported effect sizes as ranges across models. For income we used only wage and salary income, and the village-level bus data are from 2020.
