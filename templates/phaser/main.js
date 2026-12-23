import Phaser from 'phaser'
import {fight} from '../shared.js'
let target,health,label
new Phaser.Game({type:Phaser.CANVAS,width:640,height:400,backgroundColor:'#151322',audio:{noAudio:true},scene:{
 create(){target=this.add.circle(320,200,60,0xff4b20);label=this.add.text(25,25,'');health=fight()},
 update(t){target.x=320+150*Math.sin(t/430);label.setText('TAP TO STRIKE   '+health()*5+'%')}
}})
