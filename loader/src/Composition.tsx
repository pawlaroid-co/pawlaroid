import {AbsoluteFill, Composition, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {headlineText, introFrame, order, taglineText} from '../../src/intro.js';

const Intro = ({preview}: {preview:boolean}) => {
  const {width,height,fps} = useVideoConfig();
  const t = useCurrentFrame()/fps;
  const side = Math.min(width,height);
  const {shirt,logo,title,tagline,photos} = introFrame(t,side,width);
  return <AbsoluteFill style={{backgroundColor:'white'}}>
    {preview && <Img src={staticFile(width < height ? 'mobile-upload.png' : 'page.png')} style={{width:'100%',opacity:Math.max(0,Math.min(1,(t-4.74)/0.26))}}/>}
    <div style={{position:'absolute',left:(width-side)/2, top:(height-side)/2}}>
      <Img src={staticFile('10.png')} style={shirt as React.CSSProperties}/>
      <Img src={staticFile('pawlaroid_logo_text.png')} style={logo as React.CSSProperties}/>
      <div style={title as React.CSSProperties}>{headlineText}</div>
      <div style={tagline as React.CSSProperties}>{taglineText}</div>
      {order.map((id,i)=><Img key={id} src={staticFile(id+'.png')} style={photos[i] as React.CSSProperties}/>)}
    </div>
  </AbsoluteFill>;
};
export const MyComposition = () => <>
  <Composition id="Loader" component={Intro} defaultProps={{preview:false}} durationInFrames={300} fps={60} width={1800} height={1080}/>
  <Composition id="MobileHandoff" component={Intro} defaultProps={{preview:true}} durationInFrames={420} fps={60} width={390} height={844}/>
  <Composition id="Handoff" component={Intro} defaultProps={{preview:true}} durationInFrames={390} fps={60} width={1800} height={1080}/>
</>;
