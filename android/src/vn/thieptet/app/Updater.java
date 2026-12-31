package vn.thieptet.app;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;

/** Tải nội dung mới từ trang web về máy, kiểm mã SHA-256 từng tệp, đủ hết mới dùng. Không phụ thuộc Android nên thử được trên máy tính. */
class Updater {
  static byte[] read(InputStream i) throws IOException { try { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); return o.toByteArray(); } finally { i.close(); } }
  static int version(byte[] list) throws IOException { return Integer.parseInt(new String(list, "UTF-8").trim().split("\n")[0].trim()); }
  static byte[] get(String u) throws IOException { HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection(); c.setConnectTimeout(8000); c.setReadTimeout(20000); c.setUseCaches(false); try { if (c.getResponseCode() != 200) throw new IOException(u + " " + c.getResponseCode()); return read(c.getInputStream()); } finally { c.disconnect(); } }
  static String sha(byte[] b) throws Exception { StringBuilder s = new StringBuilder(); for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x)); return s.toString(); }
  static void wipe(File f) { File[] l = f.listFiles(); if (l != null) for (File x : l) wipe(x); f.delete(); }

  /** Thư mục bản mới nhất đã tải đủ và mới hơn bản đóng sẵn trong APK; null là dùng bản trong APK. */
  static File current(File root, int bundled) {
    File best = null; int v = bundled; File[] l = root.listFiles();
    if (l != null) for (File d : l) if (d.getName().matches("\\d{1,9}") && Integer.parseInt(d.getName()) > v) { v = Integer.parseInt(d.getName()); best = d; }
    return best;
  }
  /** Nơi đầu lỗi thì thử nơi sau. */
  static boolean update(String[] sites, File root, int bundled) throws Exception {
    Exception last = null; for (String s : sites) try { return update(s, root, bundled); } catch (Exception e) { last = e; } throw last;
  }
  static boolean update(String site, File root, int bundled) throws Exception {
    byte[] list = get(site + "update.txt?t=" + System.currentTimeMillis()); int v = version(list); File cur = current(root, bundled);
    if (v <= (cur == null ? bundled : Integer.parseInt(cur.getName()))) return false;
    File tmp = new File(root, "tmp"); wipe(tmp); String[] ls = new String(list, "UTF-8").trim().split("\n");
    for (int i = 1; i < ls.length; i++) {
      String h = ls[i].substring(0, 64), p = ls[i].substring(65).trim(); if (p.contains("..") || p.startsWith("/")) throw new IOException(p);
      byte[] b = get(site + p + "?v=" + v); if (!sha(b).equals(h)) throw new IOException("sai mã " + p);
      File f = new File(tmp, p); f.getParentFile().mkdirs(); FileOutputStream o = new FileOutputStream(f); try { o.write(b); o.getFD().sync(); } finally { o.close(); }
    }
    if (!tmp.renameTo(new File(root, String.valueOf(v)))) throw new IOException("đổi tên"); // chỉ khi đủ tệp mới thành bản chính thức
    File[] old = root.listFiles(); if (old != null) for (File d : old) if (d.getName().matches("\\d{1,9}") && Integer.parseInt(d.getName()) < v && !d.equals(cur)) wipe(d); // giữ lại bản đang chạy
    return true;
  }
}
