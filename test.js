// Run: node test.js  (tests the parser only)
const {normalize:N,parseAmount:A,detect:D,nameCand:C,matchName:M}=require("./app.js");
const eq=(a,b,m)=>{if(a!==b){console.log("FAIL",m,"got",a,"want",b);process.exitCode=1}else console.log("ok  ",m)};
eq(A(N("Sharma ji, do sau chalis, udhaar")),240,"do sau chalis");
eq(A(N("Sharma ji ne paanch sau diye")),500,"paanch sau");
eq(A(N("Raju bhai 240 likh do")),240,"digits + likh do");
eq(A(N("Meena aunty two forty credit")),240,"two forty");
eq(A(N("dedh sau")),150,"dedh sau");eq(A(N("dhai sau")),250,"dhai sau");eq(A(N("sawa sau")),125,"sawa sau");
eq(A(N("शर्मा जी २४० उधार")),240,"devanagari digits");
eq(A(N("Sharma ji ka kitna baaki hai")),null,"no amount");
eq(D(N("Aaj kiska paisa baaki hai")),"list","list");eq(D(N("Sharma ji ko yaad dilao")),"remind","remind");
eq(D(N("Sharma ji ne paanch sau diye")),"payment","payment");eq(D(N("wapas")),"undo","undo");
eq(C(N("Sharma ji, do sau chalis, udhaar")),"sharma ji","name extract");
const cs=[{name:"Sharma ji",alias:["शर्मा"]},{name:"Meena aunty"}];
eq(M("sarma",cs)[0].x.name,"Sharma ji","fuzzy sarma");eq(M("शर्मा जी",cs)[0].x.name,"Sharma ji","devanagari name");
