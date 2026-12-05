import UIKit
import WebKit
import AVFoundation
import MediaPlayer
import SafariServices
import StoreKit
import Capacitor

// MARK: - Scene

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        let vc = IbizaBridgeViewController()
        if let item = connectionOptions.shortcutItem { vc.pendingPath = IbizaShortcuts.path(for: item) }
        window = UIWindow(windowScene: windowScene)
        window?.backgroundColor = UIColor(red: 11/255, green: 9/255, blue: 18/255, alpha: 1)
        window?.rootViewController = vc
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }

    // Home-screen quick actions (long-press the app icon)
    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {
        (window?.rootViewController as? IbizaBridgeViewController)?.open(path: IbizaShortcuts.path(for: shortcutItem))
        completionHandler(true)
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        IbizaAudio.activate()
        IbizaReview.countLaunch(in: scene as? UIWindowScene)
    }
}

// MARK: - Quick actions

enum IbizaShortcuts {
    static func path(for item: UIApplicationShortcutItem) -> String {
        switch item.type {
        case "app.ibizadj.viral": return "/viral?source=ios-app"
        case "app.ibizadj.search": return "/?source=ios-app#search"
        case "app.ibizadj.blend": return "/blend?source=ios-app"
        default: return "/?source=ios-app"
        }
    }
}

// MARK: - Audio: keeps the DJ playing on the lock screen and in the background

enum IbizaAudio {
    static func activate() {
        let s = AVAudioSession.sharedInstance()
        try? s.setCategory(.playback, mode: .default, options: [])
        try? s.setActive(true)
    }
}

// MARK: - Rate-the-app prompt (Apple-controlled, at most 3 times a year)

enum IbizaReview {
    static func countLaunch(in scene: UIWindowScene?) {
        let d = UserDefaults.standard
        let n = d.integer(forKey: "ibz.launches") + 1
        d.set(n, forKey: "ibz.launches")
        guard n == 5 || n == 25 || n == 80, let scene = scene else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 20) {
            if #available(iOS 16.0, *) { AppStore.requestReview(in: scene) } else { SKStoreReviewController.requestReview(in: scene) }
        }
    }
}

// MARK: - The bridge view controller

final class IbizaBridgeViewController: CAPBridgeViewController, WKScriptMessageHandler {
    var pendingPath: String?
    private let haptic = UIImpactFeedbackGenerator(style: .light)

    override func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let c = super.webViewConfiguration(for: instanceConfiguration)
        c.allowsPictureInPictureMediaPlayback = true
        let ucc = c.userContentController
        ucc.addUserScript(WKUserScript(source: "document.documentElement.classList.add('ibz-native','ibz-ios');window.__ibzPlatform='ios';",
                                       injectionTime: .atDocumentStart, forMainFrameOnly: true))
        ucc.addUserScript(WKUserScript(source: IbizaNativeJS.source, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        ucc.add(WeakScriptHandler(self), name: "ibz")
        return c
    }

    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        IbizaAudio.activate()
        webView?.isOpaque = false
        webView?.backgroundColor = UIColor(red: 11/255, green: 9/255, blue: 18/255, alpha: 1)
        webView?.scrollView.backgroundColor = webView?.backgroundColor
        webView?.allowsBackForwardNavigationGestures = true
        if #available(iOS 16.4, *) { webView?.isInspectable = false }
        setupRemoteCommands()
        if let p = pendingPath { pendingPath = nil; DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { [weak self] in self?.open(path: p) } }
    }

    func open(path: String) {
        guard let url = URL(string: "https://ibizadj.app" + path) else { return }
        webView?.load(URLRequest(url: url))
    }

    // Lock screen / headphone / CarPlay-style remote buttons -> the DJ
    private func setupRemoteCommands() {
        let rc = MPRemoteCommandCenter.shared()
        rc.togglePlayPauseCommand.addTarget { [weak self] _ in self?.remote("toggle"); return .success }
        rc.nextTrackCommand.isEnabled = true
        rc.nextTrackCommand.addTarget { [weak self] _ in self?.remote("next"); return .success }
    }

    private func remote(_ action: String) {
        webView?.evaluateJavaScript("window.dispatchEvent(new CustomEvent('ibz:remote',{detail:'\(action)'}))", completionHandler: nil)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let m = message.body as? [String: Any], let type = m["type"] as? String else { return }
        switch type {
        case "haptic":
            haptic.impactOccurred()
        case "now":
            // WebKit publishes the Now Playing card from the page's Media Session; keep the audio session active for it.
            IbizaAudio.activate()
        case "open":
            if let s = m["url"] as? String, let url = URL(string: s), ["https", "http"].contains(url.scheme ?? "") {
                let sf = SFSafariViewController(url: url)
                sf.preferredControlTintColor = UIColor(red: 1, green: 0.31, blue: 0.64, alpha: 1)
                present(sf, animated: true)
            }
        default:
            break
        }
    }
}

/// Avoids a retain cycle between WKUserContentController and the view controller.
final class WeakScriptHandler: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ ucc: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(ucc, didReceive: message)
    }
}

// MARK: - The page layer injected into ibizadj.app (sign-in, Now Playing, haptics, share, delete account)

enum IbizaNativeJS {
    static let source = #"""
/* IBIZA DJ iOS app layer. Injected by the native shell into ibizadj.app pages only. */
(function () {
  'use strict';
  if (window.__ibzNative) return;
  var host = location.hostname;
  if (!/(^|\.)ibizadj\.app$|^ibiza-dj\.vercel\.app$/.test(host)) return;
  window.__ibzNative = { platform: 'ios', version: '1.0' };
  var root = document.documentElement;
  root.classList.add('ibz-native', 'ibz-ios');
  var post = function (m) { try { window.webkit.messageHandlers.ibz.postMessage(m); } catch (e) {} };
  var P = function () { return (window.Capacitor && window.Capacitor.Plugins) || {}; };

  /* 1. App-store-safe UI: email sign-in only (Google/X blocked in embedded web views),
        no "install the app" / Chrome extension / other-store prompts inside the app. */
  var css = [
    '[data-auth=google],[data-auth=x],.xbtn,.ibz-gout{display:none!important}',
    '.ibz-appchip,#ibz-appchip,[data-ibz-install],a[href^="/app"],a[href^="/install"],a[href^="/download"],a[href^="/get-app"],a[href^="/chrome"],a[href*="ibizadj.app/app"],a[href*="ibizadj.app/chrome"],a[href*="chrome.google.com"],a[href*="play.google.com"]{display:none!important}',
    'html.ibz-native body{-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overscroll-behavior-y:none}',
    'html.ibz-native input,html.ibz-native textarea{font-size:16px}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'ibz-native-css'; st.textContent = css;
  (document.head || root).appendChild(st);

  /* 2. Lock screen + Control Center: Now Playing card from the DJ's live track. */
  var ms = navigator.mediaSession;
  var last = '';
  function setNow(t) {
    if (!t || !t.title) return;
    var key = t.title + '|' + t.artist;
    if (key === last) return; last = key;
    var art = t.cover ? String(t.cover).replace(/\/\d+x\d+-/, '/1000x1000-') : 'https://ibizadj.app/app-icon-512.png';
    if (ms && window.MediaMetadata) {
      try { ms.metadata = new MediaMetadata({ title: t.title, artist: t.artist || '', album: 'IBIZA DJ', artwork: [{ src: art, sizes: '1000x1000', type: 'image/jpeg' }] }); } catch (e) {}
    }
    post({ type: 'now', title: t.title, artist: t.artist || '', cover: art });
  }
  addEventListener('sel:now', function (e) { try { setNow(e.detail.pick.t); } catch (x) {} });
  function liveDeck() { try { var S = window.Selector; if (S && S.Engine && S.S.mode === 'preview') return S.Engine.liveIdx(); if (S && S.YTM && S.YTM.cur) return S.YTM.cur.deckIdx; } catch (e) {} return 0; }
  function clickFirst(sels) { for (var i = 0; i < sels.length; i++) { var b = document.querySelector(sels[i]); if (b) { b.click(); return true; } } return false; }
  function togglePlay() { return clickFirst(['.pbtn[data-act=play][data-d="' + liveDeck() + '"]', '#ibzm-play', '[data-act=playpause]', 'button[aria-label="Pause"]', 'button[aria-label="Play"]']); }
  function next() { try { if (window.IbizaDJ && typeof window.IbizaDJ.skip === 'function') { window.IbizaDJ.skip(); return; } } catch (e) {} clickFirst(['[data-act=next]', '[data-act=skip]', '#skip', '.skip', 'button[aria-label*="Skip"]', 'button[aria-label*="Next"]']); }
  if (ms) {
    try { ms.setActionHandler('play', togglePlay); } catch (e) {}
    try { ms.setActionHandler('pause', togglePlay); } catch (e) {}
    try { ms.setActionHandler('nexttrack', next); } catch (e) {}
    try { ms.setActionHandler('seekbackward', null); ms.setActionHandler('seekforward', null); } catch (e) {}
  }
  window.addEventListener('ibz:remote', function (e) { var a = e.detail; if (a === 'toggle' || a === 'play' || a === 'pause') togglePlay(); else if (a === 'next') next(); });

  /* 3. Real haptics on the decks: Taptic Engine instead of navigator.vibrate (unsupported on iOS). */
  var lastBuzz = 0;
  function tap(style) { var n = Date.now(); if (n - lastBuzz < 40) return; lastBuzz = n; var H = P().Haptics; if (H) { try { H.impact({ style: style || 'LIGHT' }); return; } catch (e) {} } post({ type: 'haptic', style: style || 'LIGHT' }); }
  try { navigator.vibrate = function (ms) { tap(ms >= 10 ? 'MEDIUM' : 'LIGHT'); return true; }; } catch (e) {}
  document.addEventListener('pointerdown', function (e) {
    var t = e.target && e.target.closest && e.target.closest('.pbtn,.platter,.xtrack,.knob,.fader,.dj-tile,[data-dj],.tab,.gbtn,.btn');
    if (t) tap(t.matches('.platter,.xtrack') ? 'MEDIUM' : 'LIGHT');
  }, { passive: true, capture: true });
  addEventListener('sel:now', function () { var H = P().Haptics; try { H && H.notification({ type: 'SUCCESS' }); } catch (e) {} });

  /* 4. Native share sheet for every share button (navigator.share -> iOS share sheet). */
  if (!navigator.share) {
    navigator.share = function (d) { var S = P().Share; return S ? S.share({ title: d && d.title, text: d && d.text, url: (d && d.url) || location.href, dialogTitle: 'Share IBIZA' }) : Promise.reject(new Error('share')); };
  }

  /* 5. Delete account inside the app (App Store rule 5.1.1(v)). Adds a button next to "Sign out". */
  function addDelete() {
    var so = document.getElementById('signout');
    if (!so || document.getElementById('ibz-delacct')) return;
    var b = document.createElement('button');
    b.id = 'ibz-delacct'; b.type = 'button'; b.className = 'btn'; b.textContent = 'Delete account';
    b.style.cssText = 'margin-top:6px;color:#ff8a8a;border-color:#ff8a8a55';
    b.addEventListener('click', deleteAccount);
    so.insertAdjacentElement('afterend', b);
  }
  async function deleteAccount() {
    var fb = window.firebase, u = null;
    try { u = fb && fb.app().auth().currentUser; } catch (e) {}
    if (!u) { alert('Sign in first, then tap Delete account.'); return; }
    if (!confirm('Delete your IBIZA account? Your profile, taste, favorites and saved items are removed. This cannot be undone.')) return;
    var uid = u.uid, email = u.email || '';
    try { await fb.app().firestore().collection('users').doc(uid).delete(); } catch (e) {}
    try { await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ topic: 'help', name: 'ACCOUNT DELETION', email: email || 'no-email@ibizadj.app', msg: 'DELETE ACCOUNT: remove all data linked to uid ' + uid + ' (friends, chat, contact messages). The account itself was deleted in the iOS app.', page: '/ios-app/delete', plat: 'ios-app', member: true }) }); } catch (e) {}
    try { await u.delete(); }
    catch (e) {
      if (String(e && e.code).indexOf('requires-recent-login') >= 0) { alert('For your security, sign in again, then tap Delete account once more.'); try { await fb.app().auth().signOut(); } catch (x) {} return; }
    }
    try { await fb.app().auth().signOut(); } catch (e) {}
    try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
    alert('Your IBIZA account has been deleted.');
    location.href = '/?source=ios-app';
  }
  new MutationObserver(addDelete).observe(root, { childList: true, subtree: true });

  /* 6. Keep links to other sites out of the app's web view (opened in Safari by the shell). */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (/^(mailto|tel|sms):/.test(u.protocol)) return;
    if (!/(^|\.)ibizadj\.app$/.test(u.hostname) && a.target === '_blank') { e.preventDefault(); post({ type: 'open', url: u.href }); }
  }, true);

  post({ type: 'ready', path: location.pathname });
})();

"""#
}
