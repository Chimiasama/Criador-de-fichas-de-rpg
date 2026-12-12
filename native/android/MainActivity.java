package app.forjadefichas.rpg;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SheetFilesPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
