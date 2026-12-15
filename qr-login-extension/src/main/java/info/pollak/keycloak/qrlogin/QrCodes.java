package info.pollak.keycloak.qrlogin;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;

/**
 * QR-kód SVG-ként, data: URI-ban. A ZXing a Keycloakban már benne van (a TOTP beállításhoz használja),
 * így nem kell külön csomagolni. SVG, hogy bármekkora méretben éles maradjon, és a téma egy sima
 * &lt;img&gt;-gel meg tudja jeleníteni.
 */
final class QrCodes {

    private QrCodes() {
    }

    static String svgDataUri(String content) {
        BitMatrix matrix;
        try {
            // Margó nélkül: a fehér keretet a téma adja
            matrix = new QRCodeWriter().encode(content, BarcodeFormat.QR_CODE, 0, 0,
                    Map.of(EncodeHintType.MARGIN, 0, EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M));
        } catch (WriterException e) {
            throw new IllegalStateException("Nem sikerült QR-kódot készíteni", e);
        }

        int size = matrix.getWidth();
        StringBuilder path = new StringBuilder();
        for (int y = 0; y < size; y++) {
            for (int x = 0; x < size; x++) {
                if (!matrix.get(x, y)) continue;
                // Egymás melletti modulokat egy téglalappá vonunk össze (kisebb SVG)
                int start = x;
                while (x + 1 < size && matrix.get(x + 1, y)) x++;
                path.append('M').append(start).append(' ').append(y)
                        .append('h').append(x - start + 1).append("v1h-").append(x - start + 1).append('z');
            }
        }

        String svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 " + size + " " + size + "\""
                + " shape-rendering=\"crispEdges\"><path fill=\"#000\" d=\"" + path + "\"/></svg>";
        return "data:image/svg+xml;base64," + Base64.getEncoder().encodeToString(svg.getBytes(StandardCharsets.UTF_8));
    }
}
