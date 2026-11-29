-- One row per city/hour. Each simulated play lasts one hour and uses 2 GB.
WITH hourly AS (
 SELECT city, hour, SUM(plays) AS hours,
        SUM(plays * 2) AS delivered_gb,
        SUM(CASE WHEN title > slots THEN plays * 2 ELSE 0 END) AS upstream_gb,
        SUM(CASE WHEN title > slots + 15 THEN plays * 2 ELSE 0 END)
          + CASE WHEN hour % 24 = 3 THEN 30 ELSE 0 END AS expanded_gb
 FROM demand GROUP BY city, hour
)
SELECT city, SUM(hours) AS hours, SUM(delivered_gb) AS delivered,
 SUM(upstream_gb) AS upstream, SUM(expanded_gb) AS expanded,
 MAX(upstream_gb)*8.0/3600 AS peak, MAX(expanded_gb)*8.0/3600 AS newPeak
FROM hourly GROUP BY city ORDER BY city;
