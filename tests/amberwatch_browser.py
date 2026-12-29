"""Play the published Godot export using only visible controls in an isolated context."""
import json
import os
import sys

from playwright.sync_api import sync_playwright

ORIGIN = os.getenv("GAME_ORIGIN", "http://127.0.0.1:17649")
SLOTS = [(320,163),(497,249),(298,416),(590,466),(838,272),(953,468),
         (320,244),(435,458),(632,242),(547,367),(866,366),(1191,325),(735,496),(943,170)]
COST = [3,3,1,2,4,2,3,3]


class Board:
    def __init__(self, browser, touch=False):
        self.errors = []
        self.touch = touch
        self.page = browser.new_page(has_touch=touch, locale="en-US",
            viewport={"width":844,"height":390} if touch else {"width":1024,"height":576})
        self.page.on("pageerror",lambda err: self.errors.append(str(err)))
        self.page.on("console",lambda msg: self.errors.append(msg.text) if msg.type=="error" else None)
        self.canvas = self.page.locator("#canvas")

    def start(self):
        self.page.locator("#start").click()
        self.page.wait_for_selector("#canvas[data-state]",timeout=120000)
        self.page.wait_for_timeout(140)
        assert not self.state()["failure"]

    def state(self):
        return json.loads(self.canvas.get_attribute("data-state"))

    def wait(self, condition, timeout=6000):
        self.page.wait_for_function("() => {const s=JSON.parse(document.querySelector('canvas').dataset.state);return "+condition+"}",timeout=timeout)

    def tap(self,x,y):
        rect = self.canvas.bounding_box()
        k = min(rect["width"]/1344,rect["height"]/756)
        click = self.page.touchscreen.tap if self.touch else self.page.mouse.click
        click(rect["x"]+rect["width"]/2+(x-672)*k,rect["y"]+rect["height"]/2+(y-378)*k)
        self.page.wait_for_timeout(90)

    def deploy(self):
        s = self.state()
        if len(s["team"]) == s["limit"] < 8 and s["gold"]>=9:
            self.tap(950,706)
            self.wait("s.limit>"+str(s["limit"]))
        for _ in range(8):
            s = self.state()
            team = {unit:count for _,unit,count in s["team"]}
            for unit in [4,6,3,1,5,0,7,2]:
                if unit not in s["shop"] or s["gold"]<COST[unit] or team.get(unit,0)>=9:
                    continue
                if unit not in team and len(team)==s["limit"]:
                    continue
                i = s["shop"].index(unit)
                self.tap(260+132*i,667)
                self.wait("s.card==="+str(i))
                self.tap(*SLOTS[[2,4,3,6,9,10,8,1][unit]])
                self.wait("s.gold==="+str(s["gold"]-COST[unit]))
                break
            else:
                if s["gold"]<7:
                    return
                self.tap(943,646)
                self.wait("s.gold<"+str(s["gold"]))

    def campaign(self):
        self.page.goto(ORIGIN+"/ko/play/amberwatch/")
        self.start()
        for wave in range(1,21):
            s = self.state()
            assert s["phase"]=="ready" and s["wave"]==wave, s
            self.deploy()
            self.tap(1161,664)
            self.wait("s.phase==='battle'")
            if wave==1:
                self.tap(1025,678)
                self.tap(1025,678)
                self.wait("s.speed===3")
            self.wait("s.phase!=='battle'",90000)
            s = self.state()
            print(wave,s["phase"],s["hp"],s["kills"],flush=True)
            assert not s["failure"] and s["phase"]!="lost", s
            if wave in [5,10,15]:
                assert s["modal"]=="gift"
                self.tap(367,447)
                self.wait("s.phase==='ready' && !s.modal")
        assert s["phase"]=="won"
        self.tap(490,567)
        self.wait("s.wave===1 && s.phase==='ready' && !s.modal")
        assert not self.errors,self.errors

    def errors_and_recovery(self):
        p = self.page
        p.route("**/amberwatch.js",lambda route: route.abort(),times=1)
        p.goto(ORIGIN+"/play/amberwatch/")
        p.locator("#start").click()
        p.get_by_role("button", name="Reload").click()
        p.wait_for_load_state("load")
        self.start()
        self.tap(788,667)
        self.tap(547,367)
        self.wait("s.gold===6")
        self.tap(1161,664)
        self.wait("s.phase==='battle'")
        # This context has its own throwaway save. Corrupt only its current checkpoint.
        p.evaluate("localStorage.setItem('arcade:amberwatch:user://amberwatch.save','broken')")
        p.reload()
        self.start()
        self.wait("s.gold===6 && s.team.length===5 && s.phase==='ready'")
        p.add_init_script("Storage.prototype.setItem=()=>{throw new Error('storage denied')}")
        p.reload()
        self.start()
        self.tap(943,646)
        self.wait("s.failure && s.gold===4")
        self.tap(1161,664)
        self.wait("s.phase==='battle' && s.failure")
        p.reload()
        self.start()
        self.wait("s.gold===6 && s.team.length===5")
        print("Load retry, backup, denied storage and replay passed")

    def smoke(self):
        p = self.page
        p.goto(ORIGIN+"/")
        p.locator('a[href="play/amberwatch/"]').click()
        p.wait_for_url(ORIGIN+"/play/amberwatch/")
        assert not p.evaluate("performance.getEntriesByType('resource').some(r=>/\\.(wasm|pck)$/.test(r.name))")
        self.start()
        assert self.state()["names"][0]=="Rhino Beetle"
        self.tap(788,667)
        self.tap(547,367)
        self.wait("s.gold===6 && s.team.length===5")
        self.tap(1161,664)
        self.wait("s.phase==='battle'")
        self.tap(1234,43)
        self.wait("s.modal==='pause'")
        self.tap(770,429)
        self.wait("s.modal==='settings'")
        self.tap(673,305)
        p.wait_for_url(ORIGIN+"/ko/play/amberwatch/")
        self.wait("s.names[0]==='장수풍뎅이'")
        p.reload()
        self.start()
        self.wait("s.gold===6 && s.team.length===5 && s.phase==='ready' && s.names[0]==='장수풍뎅이'")
        self.tap(1234,43)
        self.tap(672,510)
        self.wait("s.modal==='confirm'")
        self.tap(672,510)
        self.wait("s.hard && s.gold===10")
        self.tap(1234,43)
        self.tap(672,590)
        p.wait_for_url(ORIGIN+"/ko/")
        p.locator('a[href="play/amberwatch/"]').click()
        self.start()
        assert self.state()["hard"]
        assert not self.errors,self.errors
        print("Touch, replay, language, hard mode and save/exit passed")

if __name__=="__main__":
    with sync_playwright() as pw:
        engine = os.getenv("BROWSER","chromium")
        args = {"args":["--enable-unsafe-swiftshader"]} if engine=="chromium" else {}
        browser = getattr(pw,engine).launch(**args)
        if "--campaign" in sys.argv:
            Board(browser).campaign()
        elif "--errors" in sys.argv:
            Board(browser).errors_and_recovery()
        else:
            Board(browser,True).smoke()
        browser.close()
