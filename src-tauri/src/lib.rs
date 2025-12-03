use tauri::{Manager, menu::{Menu, MenuItem}, tray::{TrayIconBuilder, TrayIconEvent}};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_global_shortcut::Builder::new().build())
    .plugin(tauri_plugin_clipboard_manager::init())
    .plugin(tauri_plugin_shell::init())
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }

      // 创建系统托盘菜单
      let show_item = MenuItem::with_id(app, "show", "显示窗口", true, None::<&str>)?;
      let quit_item = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;
      let menu = Menu::with_items(app, &[&show_item, &quit_item])?;

      // 创建系统托盘图标
      let _tray = TrayIconBuilder::new()
        .menu(&menu)
        .icon(app.default_window_icon().unwrap().clone())
        .tooltip("DEV TOOLS 2077")
        .on_menu_event(|app, event| {
          match event.id.as_ref() {
            "show" => {
              if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.set_focus();
              }
            }
            "quit" => {
              app.exit(0);
            }
            _ => {}
          }
        })
        .on_tray_icon_event(|tray, event| {
          if let TrayIconEvent::Click { button, .. } = event {
            // 左键点击托盘图标显示/隐藏窗口
            if button == tauri::tray::MouseButton::Left {
              if let Some(app) = tray.app_handle().get_webview_window("main") {
                if app.is_visible().unwrap_or(false) {
                  let _ = app.hide();
                } else {
                  let _ = app.show();
                  let _ = app.set_focus();
                }
              }
            }
          }
        })
        .build(app)?;

      // 全局快捷键功能 - 因为macOS对快捷键限制极其严格，暂时禁用
      // 后续会在应用内添加"设置"面板，让用户自定义未被占用的快捷键
      // 目前通过系统托盘图标快速访问应用
      /*
      #[cfg(target_os = "macos")]
      let shortcut = "Cmd+F8";
      #[cfg(not(target_os = "macos"))]
      let shortcut = "Ctrl+F8";

      let app_handle = app.handle().clone();
      app.global_shortcut().on_shortcut(shortcut, move |_app, _shortcut, _event| {
        if let Some(window) = app_handle.get_webview_window("main") {
          if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
          } else {
            let _ = window.show();
            let _ = window.set_focus();
          }
        }
      }).unwrap();

      match app.global_shortcut().register(shortcut) {
        Ok(_) => println!("✅ 全局快捷键 {} 注册成功！", shortcut),
        Err(e) => println!("⚠️  全局快捷键注册失败: {}，应用仍可正常使用", e),
      }
      */

      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
