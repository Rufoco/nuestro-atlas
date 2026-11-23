exports.ok=(e)=>(e.headers["x-access-code"]||"")===process.env.ACCESS_CODE&&!!process.env.ACCESS_CODE;
exports.json=(c,b)=>({statusCode:c,headers:{"content-type":"application/json"},body:JSON.stringify(b)});
