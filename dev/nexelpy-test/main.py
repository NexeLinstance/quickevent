from nexelpy import Nexelpy, View

app = Nexelpy(__file__)

@app.route("/")
async def index():
    x = View(__file__)
    x.script(parent=x.headTag, src="/dist/quickevent.min.js", type="module", props="defer")

    x.bodyTag.attribute["style"] ="background-color: black; font-family: Arial, sans-serif; color: white; padding: 20px;"
    x.div("hello world",
        id="myDiv",
        number=88,
        ls=[1, True, "apple"],
        dicts={"name": "mahziar", "age": 43},
        flag=False,
        data__my__number=1
    )
    x.p("?",id="p")
    x.button("Click me",click=[
        ["getElement","#myDiv","D"],
        "{D['data-my-number'] +=1}",
        "{D.disabled=True}",
    #    ["log", "{D['data-my-number']}"], 
    # ["setText",123,"123"]
    ])

    return x.RESPONSE()

if __name__ == "__main__":
    app.run()


