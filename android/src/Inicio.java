package io.github.lucasbaldon.ritmo.preview;

import android.app.Activity;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.*;
import android.view.Gravity;
import android.widget.TextView;
import androidx.browser.customtabs.*;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;

public final class Inicio extends Activity {
 private static final Uri SITE=Uri.parse("https://lucasbaldon.github.io/RITMO/");
 private final Handler ui=new Handler(Looper.getMainLooper());
 private boolean abriu, conectado;
 private TextView status;
 private final CustomTabsServiceConnection conexao=new CustomTabsServiceConnection(){
   @Override public void onCustomTabsServiceConnected(ComponentName nome,CustomTabsClient cliente){
     if(abriu||isFinishing()||isDestroyed())return;
     try{
       cliente.warmup(0);
       CustomTabsSession sessao=cliente.newSession(null);
       if(sessao!=null){
         new TrustedWebActivityIntentBuilder(SITE).build(sessao).launchTrustedWebActivity(Inicio.this);
         abriu=true;finish();return;
       }
     }catch(RuntimeException erro){ /* Abrir no navegador padrão. */ }
     navegador();
   }
   @Override public void onServiceDisconnected(ComponentName nome){navegador();}
 };
 private Intent link(){return new Intent(Intent.ACTION_VIEW,SITE).addCategory(Intent.CATEGORY_BROWSABLE);}
 private void navegador(){
   if(abriu||isFinishing()||isDestroyed())return;
   abriu=true;
   try{startActivity(link());finish();}
   catch(ActivityNotFoundException|SecurityException erro){status.setText("Abra o RITMO em um navegador disponível.\n"+SITE);}
 }
 @Override protected void onCreate(Bundle estado){
   super.onCreate(estado);
   status=new TextView(this);status.setGravity(Gravity.CENTER);status.setTextSize(19);
   status.setText("RITMO\nAbrindo seu plano…");setContentView(status);
   ResolveInfo padrao=getPackageManager().resolveActivity(link(),PackageManager.MATCH_DEFAULT_ONLY);
   if(padrao!=null&&padrao.activityInfo!=null){
     try{conectado=CustomTabsClient.bindCustomTabsService(this,padrao.activityInfo.packageName,conexao);}
     catch(RuntimeException erro){conectado=false;}
   }
   if(conectado)ui.postDelayed(new Runnable(){public void run(){navegador();}},2500);else navegador();
 }
 @Override protected void onDestroy(){
   ui.removeCallbacksAndMessages(null);
   if(conectado)unbindService(conexao);
   super.onDestroy();
 }
}
