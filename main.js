const { program } = require("commander");
const fs = require("fs");
const http = require("http");

program
  .requiredOption("-i, --input <path>", "input JSON file path")
  .requiredOption("-H, --host <host>", "server host")
  .requiredOption("-p, --port <port>", "server port");

program.parse(process.argv);
const options = program.opts();

if (!options.input) {
  console.error("Please, specify input file");
  process.exit(1);
}

if (!fs.existsSync(options.input)) {
  console.error("Cannot find input file");
  process.exit(1);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${options.host}:${options.port}`);
  const showDate = url.searchParams.get("date") === "true";
  const airtimeMin = Number(url.searchParams.get("airtime_min")) || 0;

  try {
    const data = await fs.promises.readFile(options.input, "utf8");
    const lines = data.split("\n").filter((line) => line.trim() !== "");

    const result = [];

    for (const line of lines) {
      try {
        const obj = JSON.parse(line);
        const airTime = Number(obj.AIR_TIME) || 0;
        const distance = Number(obj.DISTANCE) || 0;
        const date = obj.FL_DATE || "Unknown";

        if (airTime <= airtimeMin) continue;

        const flight = {
          air_time: airTime,
          distance: distance,
        };
        if (showDate) flight.date = date;

        result.push(flight);
      } catch {
        continue;
      }
    }
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Error reading file");
  }
});

server.listen(options.port, options.host, () => {
  console.log(`Server running at http://${options.host}:${options.port}/`);
});
