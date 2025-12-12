use tauri::{Manager, menu::{Menu, MenuItem}, tray::{TrayIconBuilder, TrayIconEvent, MouseButton, MouseButtonState}};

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
      let toggle_item = MenuItem::with_id(app, "toggle", "显示窗口", true, None::<&str>)?;
      let quit_item = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;
      let menu = Menu::with_items(app, &[&toggle_item, &quit_item])?;

      // 克隆 toggle_item 用于闭包
      let toggle_item_clone = toggle_item.clone();

      // 创建系统托盘图标
      let _tray = TrayIconBuilder::new()
        .menu(&menu)
        .show_menu_on_left_click(false)  // 禁止左键点击显示菜单，左键用于切换窗口
        .icon(app.default_window_icon().unwrap().clone())
        .tooltip("DEV TOOLS 2077")
        .on_menu_event(|app, event| {
          match event.id.as_ref() {
            "toggle" => {
              if let Some(window) = app.get_webview_window("main") {
                let is_visible = window.is_visible().unwrap_or(false);
                if is_visible {
                  let _ = window.hide();
                } else {
                  let _ = window.show();
                  let _ = window.set_focus();
                }
              }
            }
            "quit" => {
              app.exit(0);
            }
            _ => {}
          }
        })
        .on_tray_icon_event(move |tray, event| {
          if let TrayIconEvent::Click { button, button_state, .. } = event {
            match (button, button_state) {
              // 左键释放：切换窗口显示/隐藏
              (MouseButton::Left, MouseButtonState::Up) => {
                if let Some(window) = tray.app_handle().get_webview_window("main") {
                  let is_visible = window.is_visible().unwrap_or(false);
                  if is_visible {
                    let _ = window.hide();
                  } else {
                    let _ = window.show();
                    let _ = window.set_focus();
                  }
                }
              }
              // 右键按下：更新菜单文字
              (MouseButton::Right, MouseButtonState::Down) => {
                if let Some(window) = tray.app_handle().get_webview_window("main") {
                  let is_visible = window.is_visible().unwrap_or(false);
                  let text = if is_visible { "隐藏窗口" } else { "显示窗口" };
                  let _ = toggle_item_clone.set_text(text);
                }
              }
              _ => {}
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
