const NAMED = { Marathon: [42.2, "Marathon"], Half: [21.1, "Half marathon"] };

const longDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });

// Adds what the pages show, most recent race first.
export function describeRaces(races) {
  const list = races
    .map((race) => {
      const [km, label] = NAMED[race.distance] ?? [
        parseFloat(race.distance) || 0,
        race.distance.replace(/K$/, " km"),
      ];
      return {
        ...race,
        km,
        distanceLabel: label,
        dateLabel: longDate(race.date),
        climb:
          race.type === "trail" && race.elevation_m
            ? `${Number(race.elevation_m).toLocaleString("en-GB")} m climb`
            : "",
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  const longest = Math.max(...list.map((race) => race.km));
  return list.map((race) => ({
    ...race,
    share: Math.round((race.km / longest) * 1000) / 10,
    longest: race.km === longest,
  }));
}

// The first time the longest distance was run, unless the first or last race already marks that year.
export function firstLongest(races) {
  const first = races.findLast((race) => race.longest);
  return first === races[0] || first === races.at(-1) ? undefined : first;
}
