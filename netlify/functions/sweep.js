// Runs every 5 minutes (schedule is in netlify.toml): auto-approves proofs the admin did not review in time.
const { sweepAll } = require("./api");
exports.handler = async () => ({ statusCode: 200, body: JSON.stringify({ approved: await sweepAll() }) });
