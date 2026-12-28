#[cfg(desktop)]
use std::net::TcpStream;
#[cfg(desktop)]
use std::path::PathBuf;
#[cfg(desktop)]
use std::sync::Mutex;
#[cfg(desktop)]
use std::time::Duration;
#[cfg(desktop)]
use tauri::Manager;
#[cfg(desktop)]
use tauri_plugin_shell::ShellExt;

#[cfg(desktop)]
struct ServerProcess(Mutex<Option<tauri_plugin_shell::process::CommandChild>>);

#[tauri::command]
async fn get_server_port() -> u16 {
	3001
}

#[cfg(desktop)]
fn ensure_dir(dir: &std::path::Path) {
	if !dir.exists() {
		std::fs::create_dir_all(dir).expect("failed to create data directory");
	}
}

#[cfg(desktop)]
fn find_server_entry(app: &tauri::App) -> PathBuf {
	// In dev mode, search relative to the workspace root
	// resource_dir() is e.g. src-tauri/target/debug, we need 3 levels up
	let dev_paths = [
		"apps/server/dist/index.mjs",
		"apps/server/src/index.ts",
	];

	for p in &dev_paths {
		if let Ok(resource_dir) = app.path().resource_dir() {
			let mut dir = resource_dir;
			for _ in 0..3 {
				if let Some(parent) = dir.parent() {
					dir = parent.to_path_buf();
				}
			}
			let path = dir.join(p);
			if path.exists() {
				return path;
			}
		} else {
			let path = PathBuf::from(p);
			if path.exists() {
				return path;
			}
		}
	}

	// In production, look in the bundled resource dir
	let resource_path = app.path().resource_dir()
		.map(|d| d.join("server-dist").join("index.mjs"))
		.unwrap_or_else(|_| PathBuf::from("server-dist/index.mjs"));

	if resource_path.exists() {
		return resource_path;
	}

	panic!(
		"Server entry not found. Searched dev paths: {:?}, resource path: {:?}",
		dev_paths, resource_path
	);
}

#[cfg(desktop)]
fn resolve_auth_secret() -> String {
	if let Ok(secret) = std::env::var("AUTH_SECRET") {
		let trimmed = secret.trim();
		if !trimmed.is_empty() {
			return trimmed.to_string();
		}
	}

	let mut bytes = [0u8; 32];
	getrandom::fill(&mut bytes).expect("failed to generate a secure AUTH_SECRET");
	bytes.iter().map(|byte| format!("{byte:02x}")).collect()
}

#[cfg(desktop)]
fn setup_desktop_server(app: &tauri::App) -> Result<(), Box<dyn std::error::Error>> {
	let server_entry = find_server_entry(app);
	let is_ts = server_entry.extension().is_some_and(|e| e == "ts");

	let shell = app.shell();
	let mut cmd = shell.command("node");

	if is_ts {
		// Dev mode: run via tsx for TypeScript
		cmd = shell.command("pnpm");
		cmd = cmd.arg("tsx").arg(server_entry.to_string_lossy().to_string());
	} else {
		cmd = cmd.arg(server_entry.to_string_lossy().to_string());
	}

	// Determine data directory (user's local app data)
	let data_dir = dirs::data_local_dir()
		.map(|d| d.join("moncv"))
		.unwrap_or_else(|| PathBuf::from(std::env::temp_dir()).join("moncv"));
	ensure_dir(&data_dir);
	ensure_dir(&data_dir.join("data"));

	let app_url = "http://localhost:3001";
	let database_url = data_dir.join("data").join("app.db").to_string_lossy().to_string();
	let local_storage_path = data_dir.join("data").join("uploads").to_string_lossy().to_string();
	let auth_secret = resolve_auth_secret();

	cmd = cmd
		.env("NODE_ENV", "production")
		.env("PORT", "3001")
		.env("SERVER_PORT", "3001")
		.env("APP_URL", &app_url)
		.env("DATABASE_URL", &database_url)
		.env("AUTH_SECRET", &auth_secret)
		.env("LOCAL_STORAGE_PATH", &local_storage_path);

	let (mut rx, child) = cmd.spawn().expect("failed to spawn server process");

	app.state::<ServerProcess>().0.lock().unwrap().replace(child);

	// Wait for server to be ready before showing the window
	let addr = "127.0.0.1:3001";
	for i in 0..30 {
		if TcpStream::connect_timeout(&addr.parse().unwrap(), Duration::from_millis(500)).is_ok() {
			println!("[tauri] server ready after ~{}s", i + 1);
			break;
		}
		std::thread::sleep(Duration::from_secs(1));
	}

	tauri::async_runtime::spawn(async move {
		use tauri_plugin_shell::process::CommandEvent;
		while let Some(event) = rx.recv().await {
			match event {
				CommandEvent::Stdout(line) => {
					println!("[server] {}", String::from_utf8_lossy(&line));
				}
				CommandEvent::Stderr(line) => {
					eprintln!("[server:err] {}", String::from_utf8_lossy(&line));
				}
				CommandEvent::Terminated(payload) => {
					eprintln!("[server] process terminated: {:?}", payload);
					break;
				}
				_ => {}
			}
		}
	});

	Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
	let builder = tauri::Builder::default();

	#[cfg(target_os = "android")]
	let builder = builder
		.plugin(tauri_plugin_sql::Builder::default().build())
		.plugin(tauri_plugin_fs::init())
		.plugin(tauri_plugin_dialog::init());

	#[cfg(desktop)]
	let builder = builder
		.plugin(tauri_plugin_shell::init())
		.manage(ServerProcess(Mutex::new(None)))
		.setup(|app| {
			setup_desktop_server(app)?;
			Ok(())
		})
		.on_window_event(|window, event| {
			if let tauri::WindowEvent::Destroyed = event {
				if let Ok(mut guard) = window.app_handle().state::<ServerProcess>().0.lock() {
					if let Some(child) = guard.take() {
						let _ = child.kill();
					}
				}
			}
		});

	builder
		.invoke_handler(tauri::generate_handler![get_server_port])
		.run(tauri::generate_context!())
		.expect("error while running tauri application");
}
