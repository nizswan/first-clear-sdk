import * as T from 'three'
import {fight} from '../shared.js'
const r=new T.WebGLRenderer(),s=new T.Scene(),c=new T.PerspectiveCamera(42,1.6,.1,10)
r.setSize(640,400,false);document.body.append(r.domElement);c.position.z=4
const target=new T.Mesh(new T.IcosahedronGeometry(1),new T.MeshNormalMaterial())
s.add(target)
const health=fight()
r.setAnimationLoop(t=>{target.rotation.set(t/500,t/300,0);target.scale.setScalar(health()/20);r.render(s,c)})
