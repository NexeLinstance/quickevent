from nexelpy import Nexelpy, View ,Nextyle

app = Nexelpy(__file__)

with Nextyle(__file__) as y:
    y.select("button").padding("1rem")

@app.route("/")
async def index():
    x = View(__file__)
    x.script(parent=x.headTag, src="/dist/quickevent.min.js", type="module", props="defer")
    x.link(parent=x.headTag,rel="stylesheet",href=y.href)
    x.link(parent=x.headTag,rel="stylesheet",href=x.url("./ana.css"))

    x.button("hover me",style="padding:2rem;",submenu="#D1",submenu__delay=300,mouseenter=["showDialog", ["#D1", "start-top", "1rem", 8, True], ["this", "end-bottom"], 0, 300],mouseleave=["hideDialog","#D1", 0, 300])

    with x.dialog(id="D1"):
        with x.div(style="padding:2rem;background-color: #f0f0f0; border-radius: 8px;"):
            x.h1("Hello World" ,submenu="#D2",submenu__delay=200,mouseenter=["showDialog", ["#D2", "start-top", "38rem", "3rem", True], ["this", "end-bottom"], 0, 300],mouseleave=["hideDialog","#D2", 0, 300])
            x.p("This is a dialog box.",submenu="#D3",submenu__delay=200,mouseenter=["showDialog", ["#D3", "start-top", "38rem", "3rem", True], ["this", "end-bottom"], 0, 300],mouseleave=["hideDialog","#D3", 0, 300])

    with x.dialog(id="D2"):
        with x.div(style="padding:2rem;background-color: #f0f0f0; border-radius: 8px;"):
            x.h1("Hello World2")
            x.p("This is a dialog box.2")

    with x.dialog(id="D3"):
        with x.div(style="padding:2rem;background-color: #f0f0f0; border-radius: 8px;"):
            x.h1("Hello World3")
            x.p("This is a dialog box.3")



    return x.RESPONSE()

if __name__ == "__main__":
    app.run(port=7000)


