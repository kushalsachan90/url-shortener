// import {createServer} from "http";
// import path from "path"
// import {readFile,writeFile} from "fs/promises"
// import crypto from "crypto"

// const PORT=3010;
// const DATA_FILE =path.join("data","links.json")
// const serveFile=async(res,filePath,contentType)=>{
//     try {
//          const data=  await readFile(filePath)
//                     res.writeHead(200,{"content-Type":contentType});
//                     res.end(data)
//            } catch (error) {
//                res.writeHead(404,{"content-Type":contentType});
//                res.end("404 page not found")
//             }
// }


//  const loadLinks=async ()=>{
//     try {
//         const data=await readFile(DATA_FILE,"utf-8");
//         return JSON.parse(data);
//     } catch (error) {
//         if(error.code==='ENOENT'){
//             await writeFile(DATA_FILE,JSON.stringify({}));
//             return {}
        
            
//         }
//     }
//  }
//  const saveLinks =async (links)=>{
//      const data = await writeFile(DATA_FILE,JSON.stringify(links))
//  }
// const server=createServer(async (req,res)=>{
   
//     if(req.method==="GET"){
//         console.log(req.url)
//          if(req.url==="/"){
//     // method 1 serveFile function is method 2 yaha hme index.html aur style.css ke liye same kaam do baar krna pada isliye function bana liye
//     //         try {
//     //        const data=  await readFile(path.join("public","index.html"));
//     //                  res.writeHead(200,{"content-type":"text/html"});
//     //                  res.end(data)
//     //         } catch (error) {
//     //             res.writeHead(404,{"content-type":"text/html"});
//     //             res.end("404 page not found")
//     //         }
//   return serveFile(res,path.join("public","index.html"),"text/html")
//        }
       
//     }
        
//         if(req.url==="/style.css"){

//             //method 1
//     //         try {
//     //        const data=  await readFile(path.join("public","style.css"));
//     //                  res.writeHead(200,{"content-type":"text/css"});
//     //                  res.end(data)
//     //         } catch (error) {
//     //             res.writeHead(404,{"content-type":"text/css"});
//     //             res.end("404 page not found")
//     //         }
//      return serveFile(res,path.join("public","style.css"),"text/css")
//         }
//         else if(req.url==="/links"){
//             const links=await loadLinks();
//             res.writeHead(200,{"Content-Type":"application/json"});
//             return res.end(JSON.stringify(links));
//         }
//         else{
//             const links=await loadLinks();
//             const shortCode=req.url.slice(1);
//             console.log("links red",req.url)
//             if(links[shortCode]){
//                 res.writeHead(302,{location:links[shortCode]})
//                 return res.end();
//             }
           
//         }
    
//         if(req.method==='POST'&&req.url==="/shorten"){


//             const links=await loadLinks();
//             let body=" ";
//             req.on("data",(chunk)=>{
//             body+=chunk;
//             })
//             req.on('end',async ()=>{
//                 console.log(body);
//                 const {url,shortCode}=JSON.parse(body);
//                 if(!url){
//                     res.writeHead(404,{"Content-Type":"text/plain"});
//                     return res.end("URL is required")
//                 }
//                 const finalShortCode=shortCode||crypto.randomBytes(4).toString("hex");


//                 if(links[finalShortCode]){
//                     res.writeHead(400,{"Content-Type":"text/plain"})
//                     return res.end("shortcode already exist please choose another")
//                 }
//                 links[finalShortCode]=url;
//                 await saveLinks(links);
//                 res.writeHead(200,{"Content-Type":"application/json"});
//                 res.end(JSON.stringify({success:true,shortCode:finalShortCode}))
//             })
//         }
     
// })
// server.listen(PORT,()=>{
//     console.log(`server is running at http://localhost:${PORT}`)
// })


import { createServer } from "http";
import path from "path";
import { readFile, writeFile } from "fs/promises";
import crypto from "crypto";

const PORT = 3010;
const DATA_FILE = path.join("data", "links.json");

const serveFile = async (res, filePath, contentType) => {
  try {
    const data = await readFile(filePath);
    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  } catch (err) {
    res.writeHead(404, { "Content-Type": contentType });
    res.end("404 Not Found");
  }
};

const loadLinks = async () => {
  try {
    const data = await readFile(DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    if (err.code === "ENOENT") {
      await writeFile(DATA_FILE, JSON.stringify({}));
      return {};
    }
    throw err;
  }
};

const saveLinks = async (links) => {
  await writeFile(DATA_FILE, JSON.stringify(links));
};

const server = createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/shorten") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      try {
        const { url, shortCode } = JSON.parse(body);
        if (!url) {
          res.writeHead(400, { "Content-Type": "text/plain" });
          return res.end("URL is required");
        }

        const links = await loadLinks();
        const finalShortCode = shortCode || crypto.randomBytes(4).toString("hex");

        if (links[finalShortCode]) {
          res.writeHead(400, { "Content-Type": "text/plain" });
          return res.end("Shortcode already exists");
        }

        links[finalShortCode] = url;
        await saveLinks(links);

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true, shortCode: finalShortCode }));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end("Invalid JSON");
      }
    });
    return;
  }

  if (req.method === "GET") {
    if (req.url === "/") return serveFile(res, path.join("public", "index.html"), "text/html");
    if (req.url === "/style.css") return serveFile(res, path.join("public", "style.css"), "text/css");
    if (req.url === "/links") {
      const links = await loadLinks();
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(links));
    }

    // Handle short code redirects
    const links = await loadLinks();
    const shortCode = req.url.slice(1);
    if (links[shortCode]) {
      res.writeHead(302, { Location: links[shortCode] });
      return res.end();
    }

    res.writeHead(404, { "Content-Type": "text/plain" });
    return res.end("URL not found");
  }

  res.writeHead(405, { "Content-Type": "text/plain" });
  res.end("Method not allowed");
});

server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
