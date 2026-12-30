// Render a single active plan in slate and brushed brass. The source remains
// untouched, with its exact pixel grid and alpha contour. No pixel readback or CORS.
(() => {
  'use strict';
  let classic=false, previous=null, surface=null;
  window.silverFloorTheme = original => {
    classic=!!original;
    if(classic){previous=null;surface=null}
  };
  window.silverFloorSurface = image => {
    if(classic||!image?.naturalWidth)return image;
    if(image===previous&&surface)return surface;
    const canvas=document.createElement('canvas');
    const w=canvas.width=image.naturalWidth,h=canvas.height=image.naturalHeight;
    const ctx=canvas.getContext('2d');
    if(!ctx||!('filter' in ctx))return image;
    ctx.fillStyle='#182a39';ctx.fillRect(0,0,w,h);
    ctx.filter='grayscale(100%) contrast(155%) brightness(70%)';
    ctx.drawImage(image,0,0);
    ctx.filter='none';
    ctx.globalCompositeOperation='multiply';
    ctx.fillStyle='#e7c894';ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='screen';
    ctx.fillStyle='#162e42';ctx.fillRect(0,0,w,h);
    // A restrained high-pass contour keeps thin walls readable while wide
    // foundations remain a muted bronze instead of a solid ivory block.
    const edge=document.createElement('canvas');
    edge.width=w;edge.height=h;
    const pen=edge.getContext('2d');
    if(pen){
      pen.filter='grayscale(100%) blur(1.7px)';
      pen.drawImage(image,0,0);
      pen.globalCompositeOperation='difference';
      pen.filter='grayscale(100%)';
      pen.drawImage(image,0,0);
      pen.globalCompositeOperation='multiply';
      pen.fillStyle='#ffdea2';pen.fillRect(0,0,w,h);
      ctx.drawImage(edge,0,0);
      edge.width=edge.height=1;
    }
    ctx.globalCompositeOperation='destination-in';
    ctx.drawImage(image,0,0);
    previous=image;
    surface=canvas;
    return canvas;
  };
})();
