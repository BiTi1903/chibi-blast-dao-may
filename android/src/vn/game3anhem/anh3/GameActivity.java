package vn.game3anhem.anh3;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.*;
import java.io.OutputStream;

public final class GameActivity extends Activity {
    private static final String HOST = ReleaseHost.VALUE;
    private static final String BASE_PATH = ReleaseHost.PATH;
    private static final String GAME = "https://" + HOST + BASE_PATH;
    private static final int SAVE_PHOTO = 31;
    private WebView web;
    private LinearLayout notice;
    private TextView status;
    private Button retry;
    private boolean failed;
    private byte[] photo;
    private ValueCallback<Uri[]> portrait;
    private static final int OPEN_FACE = 32;

    private static final int VOICE = 33;
    private static final String MIC = android.Manifest.permission.RECORD_AUDIO;
    private PermissionRequest pendingMic;

    private boolean canUseMic(PermissionRequest r) {
        Uri origin = r.getOrigin();
        String[] resources = r.getResources();
        return !isFinishing() && !isDestroyed() && web.getUrl() != null && trusted(Uri.parse(web.getUrl()))
            && "https".equals(origin.getScheme()) && HOST.equals(origin.getHost())
            && (origin.getPort() == -1 || origin.getPort() == 443)
            && resources.length == 1 && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resources[0]);
    }

    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] grants) {
        super.onRequestPermissionsResult(code, permissions, grants);
        if (code != VOICE || pendingMic == null) return;
        PermissionRequest r = pendingMic;
        pendingMic = null;
        if (permissions.length == 1 && MIC.equals(permissions[0]) && grants.length == 1
                && grants[0] == android.content.pm.PackageManager.PERMISSION_GRANTED
                && canUseMic(r) && checkSelfPermission(MIC) == android.content.pm.PackageManager.PERMISSION_GRANTED)
            r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else r.deny();
    }

    private boolean trusted(Uri u) {
        String p = u.getPath();
        boolean pathOk = "/".equals(BASE_PATH) || (p != null && (p.equals(BASE_PATH) || p.startsWith(BASE_PATH)));
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost())
            && pathOk && u.getUserInfo() == null && (u.getPort() == -1 || u.getPort() == 443);
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        FrameLayout root = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(22,141,237));
        root.addView(web);
        notice = new LinearLayout(this);
        notice.setGravity(Gravity.CENTER);
        notice.setOrientation(LinearLayout.VERTICAL);
        notice.setBackgroundColor(Color.rgb(16,65,117));
        notice.setClickable(true);
        ImageView logo = new ImageView(this);
        logo.setImageDrawable(getApplicationInfo().loadIcon(getPackageManager()));
        int side = Math.round(98 * getResources().getDisplayMetrics().density);
        notice.addView(logo, side, side);
        status = new TextView(this);
        status.setTextColor(Color.WHITE);
        status.setGravity(Gravity.CENTER);
        status.setTextSize(18);
        status.setPadding(30,30,30,25);
        notice.addView(status);
        retry = new Button(this);
        retry.setText("Thử lại");
        retry.setOnClickListener(new View.OnClickListener(){
            public void onClick(View v){ load(); }
        });
        notice.addView(retry);
        root.addView(notice);
        setContentView(root);
        immersive();
        if (android.os.Build.VERSION.SDK_INT >= 28) {
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.view.DisplayCutout c = insets.getDisplayCutout();
                v.setPadding(c == null ? 0 : c.getSafeInsetLeft(),c == null ? 0 : c.getSafeInsetTop(),
                    c == null ? 0 : c.getSafeInsetRight(),c == null ? 0 : c.getSafeInsetBottom());
                return insets;
            });
        }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setUserAgentString(s.getUserAgentString()+" Anh3Android/3.3");
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest r) {
                if (!canUseMic(r) || pendingMic != null) { r.deny(); return; }
                if (checkSelfPermission(MIC) == android.content.pm.PackageManager.PERMISSION_GRANTED)
                    r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else {
                    pendingMic = r;
                    requestPermissions(new String[]{MIC}, VOICE);
                }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r) {
                if (pendingMic == r) pendingMic = null;
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (view.getUrl()==null || !trusted(Uri.parse(view.getUrl()))) return false;
                if(portrait!=null) portrait.onReceiveValue(null);
                portrait=callback;
                Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                intent.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"image/jpeg","image/png","image/webp"});
                try { startActivityForResult(intent,OPEN_FACE); }
                catch(RuntimeException ex){ portrait=null;callback.onReceiveValue(null); }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!HOST.equals("appassets.androidplatform.net")) return null;
                Uri url = r.getUrl();
                String path = url.getPath();
                if (trusted(url) && "GET".equals(r.getMethod()) && path!=null && path.matches("/[A-Za-z0-9_./-]*") && !path.contains("..")) {
                    String name = path.equals("/") ? "index.html" : path.substring(1);
                    String mime = name.endsWith(".js") ? "application/javascript"
                        : name.endsWith(".css") ? "text/css" : name.endsWith(".html") ? "text/html"
                        : name.endsWith(".webmanifest") ? "application/manifest+json"
                        : name.endsWith(".webp") ? "image/webp" : name.endsWith(".png") ? "image/png"
                        : name.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
                    try {
                        return new WebResourceResponse(mime, "UTF-8", getAssets().open(name));
                    } catch (java.io.IOException missing) { /* No network fallback in the local build. */ }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){
                Uri u = r.getUrl();
                if (trusted(u)) return false;
                if (r.hasGesture() && r.isForMainFrame() && "anh3".equals(u.getScheme()) && "share".equals(u.getHost())){
                    String code=u.getQueryParameter("phong");
                    if(code!=null && code.matches("[A-Z0-9]{6}") && !code.matches("[0-9]{6}")){
                        String link=GAME+"?phong="+code;
                        for(String mode:new String[]{"maze","bep","anh"})
                            if("1".equals(u.getQueryParameter(mode)))link+="&"+mode+"=1";
                        Intent share=new Intent(Intent.ACTION_SEND).setType("text/plain");
                        share.putExtra(Intent.EXTRA_TEXT,"Vào phòng "+code+" chơi 3 Anh Em nhé!\n"+link);
                        startActivity(Intent.createChooser(share,"Mời bạn chơi 3 Anh Em"));
                    }
                }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError err){
                if(r.isForMainFrame()) showError();
            }
            @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse resp){
                if(r.isForMainFrame() && resp.getStatusCode()>=400) showError();
            }
            @Override public void onPageFinished(WebView v,String url){
                if(!failed && trusted(Uri.parse(url)))notice.setVisibility(View.GONE);
            }
        });
        web.setDownloadListener((url,agent,disposition,mime,length) -> {
            if (url==null || url.length()>16000000) return;
            boolean png = url.startsWith("data:image/png;base64,");
            if (!png && !url.startsWith("data:image/jpeg;base64,")) return;
            try {
                photo = Base64.decode(url.substring(url.indexOf(',')+1),Base64.DEFAULT);
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(png?"image/png":"image/jpeg");
                i.putExtra(Intent.EXTRA_TITLE,"Anh3-"+System.currentTimeMillis()+(png?".png":".jpg"));
                startActivityForResult(i,SAVE_PHOTO);
            } catch(RuntimeException ex) { photo=null; }
        });
        load();
    }
    @Override protected void onActivityResult(int req,int result,Intent data) {
        super.onActivityResult(req,result,data);
        if(req==OPEN_FACE){
            Uri uri=result==RESULT_OK && data!=null?data.getData():null;
            boolean ok=uri!=null && "content".equals(uri.getScheme()) && web.getUrl()!=null && trusted(Uri.parse(web.getUrl()));
            if(portrait!=null) portrait.onReceiveValue(ok?new Uri[]{uri}:null);
            portrait=null;
            return;
        }
        if(req!=SAVE_PHOTO)return;
        if(result==RESULT_OK && photo!=null && data!=null && data.getData()!=null){
            try (OutputStream out=getContentResolver().openOutputStream(data.getData())){
                out.write(photo);
                Toast.makeText(this,"Đã lưu ảnh",Toast.LENGTH_SHORT).show();
            } catch(Exception e){ Toast.makeText(this,"Không lưu được ảnh",Toast.LENGTH_SHORT).show(); }
        }
        photo=null;
    }
    private void load(){
        failed=false;
        status.setText("Đang mở 3 Anh Em…");
        notice.setVisibility(View.VISIBLE);
        retry.setVisibility(View.GONE);
        web.loadUrl(GAME);
    }
    private void showError(){
        failed=true;status.setText("Chưa kết nối được với 3 Anh Em.\nHãy kiểm tra mạng rồi thử lại.");
        notice.setVisibility(View.VISIBLE);retry.setVisibility(View.VISIBLE);
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("Boolean(window.anh3Back && window.anh3Back())",value -> {
            if(!"true".equals(value) && !isFinishing())
                new AlertDialog.Builder(this).setTitle("Thoát 3 Anh Em?")
                    .setNegativeButton("Ở lại",null).setPositiveButton("Thoát",(dialog,which)->finish()).show();
        });
    }
    @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();}
    @Override protected void onPause(){web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();web.onResume();immersive();}
    @Override protected void onDestroy(){pendingMic=null;web.stopLoading();web.destroy();super.onDestroy();}
}
