const http = require("http");
const fs = require("fs");
const path = require("path");
// const bodyParser = require("body-parser");

// const app = express();
// app.use(bodyParser.urlencoded({ extended: true }));
const querystring = require("querystring"); //Post request


const nameRegex = /^(?!\d+$).+/;
const pwRegex = /^(?=.*[A-Za-z])(?=.*\d).{10,}$/;

const server = http.createServer((req, res) => {

  if (req.method === "GET" && req.url === "/protectaccess.html") {
    fs.readFile(path.join(__dirname, "protectaccess.html"), (err, data) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("HTML file not found");
      } else {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(data);
      }
    });


  } else if (req.method === "GET" && req.url === "/style.css") {
    fs.readFile(path.join(__dirname, "style.css"), (err, data) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("CSS file not found");
      } else {
        res.writeHead(200, { "Content-Type": "text/css" });
        res.end(data);
      }
    });

 // HTML form
  } else if (req.method === "POST" && req.url === "/protectaccess") {
    let body = "";
    req.on("data", chunk => {
      body += chunk.toString();
    });
    req.on("end", () => {
      const formData = querystring.parse(body);
      const { name = "", pw = "", IDnumber = "" } = formData;

      const cleanID = IDnumber.replace(/[-.]/g, "");
      const maskedPw = "*".repeat(pw.length);


        // 12 number verification
      const validName = nameRegex.test(name);
      const validPw = pwRegex.test(pw);
      const validID = /^\d{12}$/.test(cleanID);

      const success = validName && validPw && validID;
      const heading = success //success message 
        ? `<h1 class="success">Successful</h1>`
        : `<h1 class="error">Access Denied Invalid Data</h1>`;
      const details = `<p>${name}, ${maskedPw}, ${cleanID}</p>`;

      fs.writeFileSync("accessresults.txt", `${name}, ${maskedPw}, ${cleanID}`);

      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(`<!doctype html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Results</title>
          <link rel="stylesheet" href="style.css">
        </head>
        <body>
          ${heading}
          ${details}
        </body>
        </html>`);
    });

  } else {//error message
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  }
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000/protectaccess.html");
});

