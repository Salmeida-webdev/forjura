import React,{useEffect,useRef,useState,lazy,Suspense} from 'react';
import Diagram from './Diagram.jsx';
let webglAvailable;
function supportsWebGL(){
 if(webglAvailable!==undefined)return webglAvailable;
 try{let gl=document.createElement('canvas').getContext('webgl2');webglAvailable=!!gl;gl?.getExtension('WEBGL_lose_context')?.loseContext()}catch{webglAvailable=false}
 return webglAvailable;
}
const Scene=lazy(()=>import('./Scene.jsx'));
class SceneBoundary extends React.Component{
 constructor(props){super(props);this.state={failed:false}}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onFail?.()}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}
export default function ViewportScene(props){
 const ref=useRef(null),[visible,S]=useState(false);
 useEffect(()=>{
  let el=ref.current;if(!('IntersectionObserver' in window)){S(true);return}
  let observer=new IntersectionObserver(([e])=>S(e.isIntersecting),{rootMargin:'180px'});
  observer.observe(el);return()=>observer.disconnect();
 },[]);
 const fallback=props.hero&&!props.story?<img className="studio-poster" src="/media/station-studio.webp" alt={props.lang?'Industrial station':'Estação industrial'}/>:<Diagram config={props.config} view={props.view} open={props.open} explode={props.explode}/>;
 useEffect(()=>{if(!visible)return;let available=supportsWebGL();props.onAvailability?.(available);if(!available)props.onFail?.()},[visible]);
 const useScene=visible&&supportsWebGL();
 return <div className={'viewport-scene '+(props.hero?'viewport-hero':'')} ref={ref}>
 {useScene?<SceneBoundary fallback={fallback} onFail={props.onFail}><Suspense fallback={fallback}><Scene {...props} fallback={fallback}/></Suspense></SceneBoundary>:fallback}
 </div>;
}
