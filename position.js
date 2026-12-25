/* Pure geometry used by the draggable panel. */
(()=> {
'use strict';
function clamp(x,y,w,h,vw,vh,pad=8){
 const minX=Math.min(pad,Math.max(0,(vw-w)/2)),minY=Math.min(pad,Math.max(0,(vh-h)/2));
 const maxX=Math.max(minX,vw-w-pad),maxY=Math.max(minY,vh-h-pad);
 const value=(v,min,max)=>Math.min(max,Math.max(min,Number.isFinite(v)?v:min));
 return {x:value(x,minX,maxX),y:value(y,minY,maxY),minX,minY,maxX,maxY};
}
function ratios(p){return {rx:p.maxX>p.minX?(p.x-p.minX)/(p.maxX-p.minX):0,ry:p.maxY>p.minY?(p.y-p.minY)/(p.maxY-p.minY):0};}
function fromRatios(r,w,h,vw,vh){const p=clamp(0,0,w,h,vw,vh);return clamp(p.minX+(p.maxX-p.minX)*r.rx,p.minY+(p.maxY-p.minY)*r.ry,w,h,vw,vh);}
globalThis.ATLASSEO_POS={clamp,ratios,fromRatios};
})();
