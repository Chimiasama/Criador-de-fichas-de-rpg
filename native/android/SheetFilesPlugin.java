package app.forjadefichas.rpg;

import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

@CapacitorPlugin(name = "SheetFiles")
public class SheetFilesPlugin extends Plugin {
    @PluginMethod
    public void printSheet(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager manager = (PrintManager) getContext().getSystemService(Context.PRINT_SERVICE);
                manager.print("Forja de Fichas",
                    getBridge().getWebView().createPrintDocumentAdapter("Forja de Fichas"), null);
                call.resolve();
            } catch (RuntimeException error) {
                call.reject("Não foi possível abrir a impressão", error);
            }
        });
    }

    @PluginMethod
    public void saveFile(PluginCall call) {
        String name = call.getString("name", "");
        String data = call.getString("data");
        if (!name.matches("[a-zA-Z0-9_-]+\\.(json|png|svg)") || data == null) {
            call.reject("Nome de arquivo ou conteúdo inválido");
            return;
        }
        String mime = name.endsWith(".json") ? "application/json" :
            name.endsWith(".png") ? "image/png" : "image/svg+xml";
        try {
            byte[] bytes = Base64.decode(data, Base64.DEFAULT);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                saveToDownloads(name, mime, bytes);
                call.resolve();
            } else {
                shareExport(name, mime, bytes);
                call.resolve();
            }
        } catch (IOException | RuntimeException error) {
            call.reject("Não foi possível exportar o arquivo", error);
        }
    }

    private void saveToDownloads(String name, String mime, byte[] bytes) throws IOException {
        var resolver = getContext().getContentResolver();
        var values = new ContentValues();
        values.put(MediaStore.Downloads.DISPLAY_NAME, name);
        values.put(MediaStore.Downloads.MIME_TYPE, mime);
        values.put(MediaStore.Downloads.IS_PENDING, 1);
        Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
        if (uri == null) throw new IOException("Downloads indisponível");
        try {
            try (OutputStream output = resolver.openOutputStream(uri)) {
                if (output == null) throw new IOException("Não foi possível abrir o arquivo");
                output.write(bytes);
            }
            values.clear();
            values.put(MediaStore.Downloads.IS_PENDING, 0);
            resolver.update(uri, values, null, null);
        } catch (IOException | RuntimeException error) {
            resolver.delete(uri, null, null);
            throw error;
        }
    }

    private void shareExport(String name, String mime, byte[] bytes) throws IOException {
        var directory = new File(getContext().getCacheDir(), "forja-exports");
        if (!directory.isDirectory() && !directory.mkdirs()) throw new IOException("Cache indisponível");
        var file = new File(directory, name);
        try (var output = new FileOutputStream(file)) {
            output.write(bytes);
        }
        Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
        var intent = new Intent(Intent.ACTION_SEND).setType(mime)
            .putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        getActivity().runOnUiThread(() ->
            getActivity().startActivity(Intent.createChooser(intent, "Exportar ficha")));
    }
}
