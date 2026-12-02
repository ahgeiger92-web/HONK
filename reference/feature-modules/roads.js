/* ---------- greater Westhaven road network ---------- */
const OX=150,OZ=120,EDGE_X=OX+26,EDGE_Z=OZ+26;
const RSEG=[['h',-OZ,-OX,OX],['h',OZ,-OX,OX],['v',-OX,-OZ,OZ],['v',OX,-OZ,OZ],['h',-26,36,OX],['h',-26,-OX,-36],['h',26,-OX,-36],['v',36,-OZ,-26],['v',-60,26,OZ],['h',-70,36,OX],['v',90,-OZ,OZ],['h',75,-60,OX]];
const RRECT=RSEG.map(s=>s[0]==='h'?{x0:s[2]-RW/2,x1:s[3]+RW/2,z0:s[1]-RW/2,z1:s[1]+RW/2}:{x0:s[1]-RW/2,x1:s[1]+RW/2,z0:s[2]-RW/2,z1:s[3]+RW/2});
function onNewRoad(x,z,m=0){for(const r of RRECT)if(x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)return true;return false;}
const OCC=[];function occupy(x0,x1,z0,z1){OCC.push({x0,x1,z0,z1});}
function occupied(x,z,m=0){for(const r of OCC)if(x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)return true;return false;}
// the original town block counts as occupied for scenery
occupy(-62,64,-48,54);
