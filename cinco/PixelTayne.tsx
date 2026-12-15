import { useLayoutEffect, useRef } from 'react'
import { chain, rigGeometry, type Point, type Pose } from '../src'

// Hand-drawn 16-bit sprite. The hat, glasses and grin move with the head joint.
const ink = '#281931', dark = '#7e3b40', shade = '#cd6949', skin = '#f39d68', light = '#ffcf93'
const palette: Record<string, string> = {
  k:ink, b:'#141225', v:'#443551', l:'#695979', d:dark, r:shade, s:skin, h:light,
  w:'#fff6ce', a:'#82edeb',
}
const portrait = [
  '        kkkkkk      kkkkkk        ',
  '       kvvlllvkkkkkkvvvbbbk       ',
  '      kvvllvvvbbbbbbbbbbbbbk      ',
  '      kvvvvbbbbbbbbbbbbbbbbk      ',
  '     kvvvbbbbbbbbbbbbbbbbbbbk     ',
  '     kvvbbbbbbbbbbbbbbbbbbbbk     ',
  '     kvbbbbbbbbbbbbbbbbbbbbbk     ',
  '    kkkkkvvvvvvvvvvvvvvvkkkkkk    ',
  '    klllvvvvvvvvvvvvvvvvvvvvbk    ',
  '  kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk  ',
  ' kllvvvvvvvvvvvvvbbbbbbbbbbbbbbbk ',
  'kbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbk',
  ' kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk ',
  '       kbbdrrrssssssssrdbbk       ',
  '       kbdrrsssshhhhsssrrbk       ',
  '       kbbbbbbbbbbbbbbbbbbk       ',
  '      kdkawbbbbksskbabbbwkdkk     ',
  '      kskabbbblksskbbbbwvkssk     ',
  '      kskbbbbvvkrhkbbbvvvksrk     ',
  '      krdkbbvvkrshrkbbvvkrrdk     ',
  '       kdrkkkkssshsrkkkkrrdk      ',
  '        krsrrssrrhdssssrrdk       ',
  '         krsshhsssshhsrrdk        ',
  '         krshddddddddsrrdk        ',
  '          krdswwwwwsdrrdk         ',
  '          krssrrrrrssrrdk         ',
  '           kdrsshhssrrdk          ',
  '            kddrrrrdddk           ',
  '              kkkkkkk             ',
]

const s = .33
const radians = Math.PI / 180
const rig = rigGeometry.tayne
const tiles = ['#955156','#e38867','#ffd39d','#bc7159','#d2927a','#f1ad7e']
const mask = ['1542103','4215352','3102425','2531032','0312510']

function draw(ctx: CanvasRenderingContext2D, p: Pose) {
  ctx.resetTransform()
  ctx.clearRect(0,0,144,144)
  ctx.translate(72,76)
  function box(color:string, x:number, y:number, w:number, h:number) {
    ctx.fillStyle = color
    ctx.fillRect(x,y,w,h)
  }
  function stroke(color:string, width:number, from:Point, to:Point, dx=0, dy=0) {
    ctx.beginPath()
    ctx.moveTo(Math.round(from.x*s)+dx, Math.round(from.y*s)+dy)
    ctx.lineTo(Math.round(to.x*s)+dx, Math.round(to.y*s)+dy)
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.lineCap='round'
    ctx.stroke()
  }
  function limb(from:Point, to:Point, width:number) {
    stroke(ink,width+2.5,from,to)
    stroke(shade,width,from,to)
    stroke(skin,width-2,from,to,-.6,-.6)
    const half = {x:from.x*.42+to.x*.58, y:from.y*.42+to.y*.58}
    stroke(light,2,from,half,-1.3,-1.3)
  }
  function leg(left:boolean) {
    const {root,joint,end} = chain(rig,p,left?'leftLeg':'rightLeg')
    limb(root,joint,10)
    limb(joint,end,7)
    ctx.save()
    ctx.translate(Math.round(end.x*s),Math.round(end.y*s))
    ctx.scale(left?-1:1,1)
    ctx.rotate(Math.max(-1.2, Math.min(0, (end.y-137)/64)))
    // Black dancing shoes with a violet highlight and solid heel.
    box(ink,-5,-6,10,12); box(ink,-4,-1,14,7); box(ink,6,1,6,5)
    box('#151328',-4,-4,8,9); box('#151328',2,1,8,4)
    box('#66587e',-3,-4,5,1); box('#817796',4,1,4,1); box('#463753',-4,4,15,1)
    ctx.restore()
  }
  leg(false); leg(true)
  const arms = [chain(rig,p,'leftArm'),chain(rig,p,'rightArm')]
  for (const arm of arms) limb(arm.root,arm.joint,7)
  ctx.save()
  const x = Math.round(p.shift*s), y = Math.round(-p.lift*s)
  ctx.translate(x,y)
  ctx.rotate(p.lean*radians)
  // The waist, shoulders, collarbones and chain rotate around the hips.
  for (let row=0; row<30; row++) {
    const w = row<3 ? 8+row*2 : Math.max(8,14-Math.floor((row-2)/3))
    const v = row-34
    box(ink,-w-1,v,2*w+2,1)
    box(shade,-w,v,2*w,1)
    box(skin,-w+1,v,2*w-4,1)
    box(light,-w+2,v,2,1)
  }
  for (const dir of [-1,1]) {
    ctx.save(); ctx.scale(dir,1)
    box(light,3,-31,7,1); box(light,3,-30,4,1)
    box(shade,2,-24,6,1); box(shade,8,-25,2,1)
    box(shade,5,-16,1,4)
    for (let i=0;i<8;i++) {
      const h=-23-Math.round(i*i/6)
      box(dark,i-1,h,2,3); box(i%2?'#fff7bb':'#ffbf20',i-1,h,2,2)
    }
    ctx.restore()
  }
  box(ink,-2,-23,4,5); box('#ffc330',-1,-22,2,3); box('#ffff9e',-1,-22,1,1)
  box(shade,-1,-10,2,1)
  box(dark,-5,-37,10,3); box(shade,-4,-35,8,4)
  ctx.translate(0,-35)
  ctx.rotate(p.head*radians)
  portrait.forEach((row,i) => {
    for (let j=0;j<row.length;j++) if (row[j] !== ' ') box(palette[row[j]],j-17,i-26,1,1)
  })
  ctx.restore()
  for (const arm of arms) {
    limb(arm.joint,arm.end,6)
    const hx=Math.round(arm.end.x*s), hy=Math.round(arm.end.y*s)
    box(ink,hx-4,hy-4,8,8); box(skin,hx-3,hy-3,6,6)
    box(light,hx-3,hy-3,5,2); box(shade,hx-2,hy+1,5,2)
    box(dark,hx+1,hy,2,1)
  }
  // Anchor the opaque mosaic to the hips so it follows every pose.
  for (const [row, colors] of mask.entries()) {
    for (let col=0; col<colors.length; col++) box(tiles[Number(colors[col])],x-14+col*4,y-8+row*4,4,4)
  }
}

export function PixelTayne({ pose, mirrored }: {pose: Pose; mirrored: boolean}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (ctx) draw(ctx,pose)
  }, [pose])
  return <canvas width={144} height={144} ref={ref} className="pixel-tayne" role="img"
    aria-label="Pixel-art Tayne dancing in a black hat and sunglasses with a mosaic over his hips"
    style={{scale:mirrored ? '-1 1' : undefined}}/>
}
