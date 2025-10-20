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
});

server.listen(options.port, options.host, () => {
  console.log(`Server running at http://${options.host}:${options.port}/`);
});
