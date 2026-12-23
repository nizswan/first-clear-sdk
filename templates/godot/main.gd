extends Node2D
# The sun strikes once per revolution. One input can reflect one strike.
const GOLD = Color("ffbc46")
const PAPER = Color("fff5d4")
const INK = Color("080a10")
const TEAL = Color("5ff9eb")
const HOT = Color("ff5226")
const WINDOW = 0.20
var sdk
var callback
var inputs
var epoch := 0
var running := false
var hp := 20
var hearts := 4
var target := 3.5
var lock_until := 0.0
var last_hit := -3.0
var missed := false
var offset := 0.0

func _ready():
    sdk = JavaScriptBridge.get_interface("FirstClear")
    if sdk == null:
        return
    callback = JavaScriptBridge.create_callback(start)
    sdk.start(callback)
    sdk.ready()

func start(args):
    offset = int(args[0].seed) % 360 * PI / 180
    epoch = Time.get_ticks_msec()
    inputs = JavaScriptBridge.create_object("Array")
    running = true

func clock() -> float:
    return (Time.get_ticks_msec() - epoch) * 0.001 if epoch else 0.0

func resolve(hit: bool):
    JavaScriptBridge.get_interface("BellAudio").strike(hit, hp)
    last_hit = clock()
    missed = not hit
    if hit:
        hp -= 1
        sdk.hit(5)
        if hp == 10:
            sdk.phase(2)
    else:
        hearts -= 1
        sdk.damage(25)
    target += 3.5 if hp > 10 else 2.8
    if not hp or not hearts:
        running = false
        sdk.inputLog(inputs)
        if hp:
            sdk.lose()
        else:
            sdk.win()

func _process(_delta):
    if running and clock() > target + WINDOW:
        resolve(false)
    queue_redraw()

func _input(event):
    if not running or not event.is_pressed() or event.is_echo():
        return
    var tap = event is InputEventScreenTouch or (event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT)
    var key = event is InputEventKey and event.keycode == KEY_SPACE
    var pad = event is InputEventJoypadButton and event.button_index == JOY_BUTTON_A
    var t = clock()
    if not (tap or key or pad) or t < lock_until:
        return
    lock_until = t + 0.62
    var entry = JavaScriptBridge.create_object("Array")
    entry.push(roundi(t * 60), 1)
    inputs.push(entry)
    if abs(target - t) <= WINDOW:
        resolve(true)

func label(y: float, text: String, px: int, color: Color):
    var size = get_viewport_rect().size
    draw_string(ThemeDB.fallback_font,Vector2(0,y),text,HORIZONTAL_ALIGNMENT_CENTER,size.x,px,color)

func ring(center: Vector2, r: float, color: Color, w: float):
    draw_arc(center,r,0,TAU,80,color,w,true)

func _draw():
    var s = get_viewport_rect().size
    var u = minf(s.x, s.y * 0.61) / 390.0
    var c = s * Vector2(0.5,0.5)
    var t = clock()
    var age = t - last_hit
    var remaining = target - t
    var active = remaining <= WINDOW and running
    var tone = HOT if hp <= 10 else GOLD
    var flash = maxf(0.0,1.0-age*3.4)
    var accent = HOT if missed else TEAL
    draw_rect(Rect2(Vector2.ZERO,s),INK)
    for i in 64:
        var pos = Vector2(fmod(i*337.13,s.x),fmod(i*231.45+t*float(3+i%5),s.y))
        draw_rect(Rect2(pos,Vector2.ONE*u*(1.0+0.55*(i%3))),Color(PAPER,0.18+0.14*sin(i+t)))
    var angle = offset + t * (0.18 if hp>10 else -0.31)
    var r = 62 + 2*sin(t*3) + 9*flash
    for i in range(6,0,-1):
        draw_circle(c,(r+12*i)*u,Color(tone,0.036))
    for i in 16:
        var v = Vector2.from_angle(angle + TAU*i/16)
        var n = v.orthogonal()
        var d = 97 + sin(3*t+i*PI/2)*6 + 8*flash
        var points = PackedVector2Array([c+(v*66-n*10)*u,c+(v*d+n*11)*u,c+(v*74+n*14)*u,c+(v*64+n*7)*u])
        draw_colored_polygon(points,tone if i%2 else PAPER)
        draw_line(points[1],points[3],Color("a25424"),1.6*u,false)
    draw_circle(c,r*u,INK)
    ring(c,r*u,tone,3*u)
    ring(c,(r-6)*u,Color(tone,0.6),1.0*u)
    for i in 36:
        var v = Vector2.from_angle(-angle*2 + TAU*i/36)
        draw_line(c+v*43*u,c+v*(49 if i%3==0 else 46)*u,tone,1.6*u,false)
    var eye = c+Vector2(sin(t*1.7)*7,cos(t*2.4)*4)*u
    draw_circle(eye,28*u,tone)
    draw_circle(eye,19*u,INK)
    draw_circle(eye,10*u,PAPER)
    draw_circle(eye-Vector2(6,6)*u,5*u,tone)
    for i in 60:
        var v = Vector2.from_angle(TAU*i/60)
        draw_line(c+v*120*u,c+v*(131 if i%5==0 else 124)*u,Color(PAPER,0.55),1.4*u,false)
    ring(c,115*u,PAPER,2*u)
    if running:
        var radius = (115+clampf(remaining,-0.2,1.8)*36)*u
        ring(c,radius,Color(TEAL,0.15),11*u)
        ring(c,radius,TEAL,4*u)
        var v = Vector2.from_angle(-PI*0.5+TAU*remaining/3.5)
        draw_circle(c+v*radius,6*u,PAPER)
    if flash > 0:
        ring(c,(115+100*age)*u,Color(accent,flash),5*u)
        draw_circle(c,100*u,Color(accent,flash*0.28))
    var top = c.y-239*u
    label(top,"ECLIPSE BELL",int(23*u),PAPER)
    label(top+24*u,("I" if hp>10 else "II")+"    /    "+str(hp*5)+"%",int(14*u),tone)
    for i in 20:
        draw_rect(Rect2(c.x+(i-10)*14*u,top+35*u,11*u,5*u),tone if i<hp else Color("353238"))
    var cue = "REFLECT" if active else "WAIT"
    if age < 0.6:
        cue = "HIT" if missed else "RETURNED"
    if not running:
        cue = "CLEAR" if hp==0 else "FALLEN"
    label(c.y+218*u,cue,int(27*u),accent if age<0.6 else (TEAL if active else PAPER))
    label(c.y+244*u,"Tap or press Space when the rings meet",int(14*u),PAPER)
    for i in 4:
        draw_circle(c+Vector2((i-1.5)*22,266)*u,u*6,TEAL if i<hearts else Color("353238"))
