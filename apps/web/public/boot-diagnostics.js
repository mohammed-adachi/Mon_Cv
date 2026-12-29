// Intentionally classic JS: this remains visible even if the module graph fails.
(() => {
	var panel = document.getElementById("boot-status");
	var details = document.getElementById("boot-details");
	var heading = document.getElementById("boot-heading");
	var reload = document.getElementById("boot-reload");
	var ready = false;
	var timer;
	function fail(message) {
		if (ready || !panel) return;
		clearTimeout(timer);
		panel.hidden = false;
		heading.textContent = "FreeCV — diagnostic de démarrage";
		details.textContent =
			String(message) +
			"\nOrigine : " +
			location.origin +
			"\nChemin : " +
			location.pathname +
			"\nWebView : " +
			navigator.userAgent +
			"\nSecure context : " +
			window.isSecureContext +
			"\nstructuredClone : " +
			typeof window.structuredClone +
			"\nPromise.withResolvers : " +
			typeof Promise.withResolvers;
		reload.hidden = false;
	}
	window.MonCVBoot = {
		fail: fail,
		ready: () => {
			ready = true;
			clearTimeout(timer);
			panel.hidden = true;
		},
	};
	reload.addEventListener("click", () => {
		location.reload();
	});
	window.addEventListener(
		"error",
		(event) => {
			if (event.error || event.message) fail(event.message || event.error);
			else if (event.target && event.target.tagName === "SCRIPT") fail(`Script non chargé : ${event.target.src}`);
		},
		true,
	);
	window.addEventListener("unhandledrejection", (event) => {
		fail(event.reason?.message || event.reason || "Promesse rejetée");
	});
	timer = setTimeout(() => {
		fail("Démarrage trop long : vérifier les modules JavaScript, la WebView, la CSP et l’API.");
	}, 25000);
})();
