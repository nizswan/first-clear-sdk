extends Node2D
var sdk
var callback
var hp = 20
var elapsed = 0.0
var last = -1.0
var running = false
func _ready():
    sdk = JavaScriptBridge.get_interface("FirstClear")
    callback = JavaScriptBridge.create_callback(start)
    sdk.start(callback)
    sdk.ready()
func start(_args):
    running = true
    elapsed = 0
    hp = 20
func _process(delta):
    if running:
        elapsed += delta
        if elapsed >= 20:
            running = false
            sdk.damage(100)
            sdk.inputLog(JavaScriptBridge.create_object("Array"))
            sdk.lose()
        queue_redraw()
func _draw():
    draw_circle(Vector2(540+sin(elapsed*2)*160,300),hp*5,Color.ORANGE_RED)
func _input(event):
    if running and event.is_pressed() and elapsed-last>.25:
        last = elapsed
        hp -= 1
        sdk.hit(5)
        if hp == 10:
            sdk.phase(2)
        if hp == 0:
            running = false
            sdk.inputLog(JavaScriptBridge.create_object("Array"))
            sdk.win()
