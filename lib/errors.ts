/* Every error I have broken on purpose, or hit, and written up. `line` is what
   the terminal prints, `find` is the extra words people paste or type.
   `to` lands on the heading that answers it. */

export type ErrorArea = "nginx" | "Docker" | "Kubernetes" | "Linux" | "Apps";

export type KnownError = {
  area: ErrorArea;
  line: string;
  means: string;
  to: string;
  find?: string;
};

export const AREA_TINT: Record<ErrorArea, string> = {
  nginx: "--l2",
  Docker: "--l3",
  Kubernetes: "--l4",
  Linux: "--l1",
  Apps: "--l5",
};

const w = (slug: string, at?: string) => `/writing/${slug}${at ? `#${at}` : ""}`;

export const ERRORS: KnownError[] = [
  { area: "Kubernetes", line: "CrashLoopBackOff", means: "It starts, dies, starts again. Read how it last died.", to: w("crashloop-says-running", "read-last-state-not-status"), find: "back-off restarting failed container pod keeps restarting" },
  { area: "nginx", line: "connect() failed (111: Connection refused) while connecting to upstream", means: "502. Wrong port, or nothing is listening there.", to: w("nginx-502-five-kinds", "a-connection-refused"), find: "502 bad gateway" },
  { area: "Docker", line: "curl: (56) Recv failure: Connection reset by peer", means: "The container is up, but the app only listens to itself.", to: w("docker-port-published-not-answering", "56-the-app-only-listens-to-itself"), find: "port mapped not answering 127.0.0.1 0.0.0.0 localhost empty reply" },
  { area: "Linux", line: "No space left on device", means: "And df still shows free space? It ran out of files.", to: w("no-space-left-on-device-free-inodes"), find: "disk full inodes df -i cannot touch enospc" },
  { area: "Kubernetes", line: "ImagePullBackOff, ends with 403 Forbidden or pull access denied", means: "The image is private and the node sent no login.", to: w("imagepullbackoff-pull-access-denied", "forbidden-or-denied"), find: "errimagepull 401 unauthorized failed to pull image ecr ghcr" },
  { area: "Kubernetes", line: "0/2 nodes are available: 1 Insufficient cpu", means: "Pending. The pod asked for more than any node has left.", to: w("pod-pending-nodes-are-available", "insufficient-cpu"), find: "pending failedscheduling insufficient memory preemption is not helpful for scheduling" },
  { area: "nginx", line: "client intended to send too large body", means: "413. The upload limit you set isn't the one being used.", to: w("nginx-413-still-after-client-max-body-size", "its-nginx-and-the-new-limit-isnt-used"), find: "413 request entity too large client_max_body_size upload" },
  { area: "nginx", line: "upstream timed out (110) while reading response header from upstream", means: "504. The app is slow, or the timeout is set for another path.", to: w("nginx-timeout-shorter-than-configured", "you-raised-it-in-the-wrong-place"), find: "504 gateway time-out timeout proxy_read_timeout operation timed out" },
  { area: "nginx", line: "upstream timed out (110) while connecting to upstream", means: "504 after 60 seconds. Nothing answered at that IP.", to: w("nginx-timeout-shorter-than-configured", "it-says-while-connecting"), find: "504 gateway time-out timeout proxy_connect_timeout operation timed out" },
  { area: "nginx", line: "upstream prematurely closed connection while reading response header", means: "502. The app took the request, then died.", to: w("nginx-502-five-kinds", "b-upstream-closed-early"), find: "502 bad gateway" },
  { area: "nginx", line: "upstream sent too big header while reading response header", means: "502. A cookie or header too big for nginx's buffer.", to: w("nginx-502-five-kinds", "c-too-big-header"), find: "502 bad gateway proxy_buffer_size cookie" },
  { area: "nginx", line: "[emerg] host not found in upstream", means: "nginx won't start, because it can't find that name.", to: w("nginx-502-five-kinds", "d-host-not-found"), find: "could not be resolved" },
  { area: "nginx", line: "502, but the app is running fine", means: "nginx is still calling the old IP.", to: w("nginx-502-five-kinds", "e-the-stale-ip"), find: "connect() failed 111 connection refused while connecting to upstream bad gateway after deploy restart container stale dns resolver" },
  { area: "nginx", line: "404 when you refresh a React page", means: "nginx looks for a file that was never there.", to: w("react-404-on-refresh-docker-nginx", "the-config-that-handles-both"), find: "react router vue spa try_files not found refresh reload vite" },
  { area: "nginx", line: "White screen after a deploy, the JS file comes back as text/html", means: "The one-line refresh fix hides missing files.", to: w("react-404-on-refresh-docker-nginx", "the-bug-that-comes-with-it"), find: "blank page mime type unexpected token react vite assets" },
  { area: "Docker", line: "executable file not found in $PATH", means: "Exit code 127. The command isn't in the image.", to: w("docker-exit-code-127"), find: "exit code 127 command not found oci runtime create failed exec" },
  { area: "Docker", line: "Error: Cannot find module, when you only typed a command", means: "Exit code 1. Often a typo in the command, not a missing package.", to: w("docker-exit-code-127", "why-the-node-image-says-1"), find: "exit code 1 node module_not_found" },
  { area: "Docker", line: "curl: (7) Failed to connect to localhost", means: "The port was never published. EXPOSE doesn't do it.", to: w("docker-port-published-not-answering", "7-you-never-published-the-port"), find: "couldn't connect to server connection refused expose" },
  { area: "Docker", line: "Bind for 0.0.0.0:8080 failed: port is already allocated", means: "Something else on your machine has that port.", to: w("docker-port-published-not-answering", "the-container-wont-start-at-all"), find: "address already in use exit code 125" },
  { area: "Docker", line: "The image is over 1 GB", means: "Find the big layer first, then three boring fixes.", to: w("docker-image-1-88-gb", "find-the-big-layer-first"), find: "docker image too big size reduce slim alpine multi stage dockerignore" },
  { area: "Docker", line: "npm error signal SIGTERM, command sh -c node", means: "npm start on a slim image. Your app never got the stop signal.", to: w("docker-stop-npm-start-sigterm", "why-one-extra-sh"), find: "docker stop npm start graceful shutdown exit code 1 pid 1 node slim" },
  { area: "Kubernetes", line: "OOMKilled, exit code 137", means: "It went over its memory limit. Node may not know the limit.", to: w("node-oomkilled-heap"), find: "out of memory killed heap max-old-space-size limit" },
  { area: "Kubernetes", line: "StartError, exit code 128", means: "The command in the YAML isn't in the image.", to: w("crashloop-says-running", "read-last-state-not-status"), find: "runcontainererror executable file not found" },
  { area: "Kubernetes", line: "unable to retrieve container logs for containerd://", means: "Right after a crash. Wait 20 seconds or drop --previous.", to: w("crashloop-says-running", "the-logs-trap"), find: "kubectl logs previous empty" },
  { area: "Kubernetes", line: "ImagePullBackOff, ends with not found", means: "That tag isn't in the registry.", to: w("imagepullbackoff-pull-access-denied", "not-found"), find: "errimagepull manifest unknown tag failed to pull image" },
  { area: "Kubernetes", line: "dial tcp: lookup registry: no such host", means: "The node can't reach the registry at all.", to: w("imagepullbackoff-pull-access-denied", "no-such-host"), find: "imagepullbackoff errimagepull i/o timeout dns" },
  { area: "Kubernetes", line: "node(s) didn't match Pod's node affinity/selector", means: "Pending. It wants a label no node has.", to: w("pod-pending-nodes-are-available", "didnt-match-pods-node-affinity-selector"), find: "0/2 nodes are available nodeselector failedscheduling label" },
  { area: "Kubernetes", line: "node(s) had untolerated taint(s)", means: "Pending. A staff only node, usually the control plane.", to: w("pod-pending-nodes-are-available", "untolerated-taint"), find: "0/2 nodes are available pod pending toleration failedscheduling" },
  { area: "Kubernetes", line: "missing request for cpu in container", means: "The HPA shows <unknown> because the pod asked for nothing.", to: w("hpa-not-scaling-missing-cpu-request", "missing-request-for-cpu"), find: "hpa unknown not scaling autoscaler failed to get cpu utilization" },
  { area: "Kubernetes", line: "the server could not find the requested resource (get pods.metrics.k8s.io)", means: "metrics-server isn't installed.", to: w("hpa-not-scaling-missing-cpu-request", "the-server-could-not-find-the-requested-resource"), find: "hpa unknown unable to fetch metrics kubectl top metrics api not available" },
  { area: "Linux", line: "Deleted a big log and the disk is still full", means: "A program still has it open. lsof +L1 shows which.", to: w("no-space-left-on-device-free-inodes", "when-df-i-looks-fine-too"), find: "rm space not freed lsof deleted" },
  { area: "Linux", line: "rm: Argument list too long", means: "Too many files for one command. Use find with -delete.", to: w("no-space-left-on-device-free-inodes", "clean-it-without-making-it-worse"), find: "delete many files millions" },
  { area: "Apps", line: "You uploaded an APK or Android App Bundle that was signed in debug mode", means: "The key file was missing and nobody told you.", to: w("flutter-release-debug-key"), find: "play console flutter release signing key.properties keystore" },
  { area: "Apps", line: "Google Play refuses the update over 16 KB pages", means: "Find the old library, then the plugin that brought it.", to: w("fix-16kb-flutter"), find: "play console flutter android 16kb elf alignment zipalign so files" },
  { area: "Apps", line: "Your app does not support 16 KB memory page sizes", means: "Play Console found an old native library. Find it, then the plugin that brought it.", to: "/check/16kb-page-size/play-console-does-not-support-16kb", find: "play console memory page size does not support 16kb must support affected requirements libraries aab release" },
  { area: "Apps", line: "This app isn't 16 KB compatible. ELF alignment check failed.", means: "It still opens, in compatible mode. Play will still block the update.", to: "/check/16kb-page-size/app-isnt-16kb-compatible", find: "page size compatible mode recompile 16kb dialog emulator android 15 16" },
  { area: "Apps", line: "check_elf_alignment.sh: UNALIGNED (2**12)", means: "A 4 KB library. Only the arm64-v8a and x86_64 lines count.", to: "/check/16kb-page-size/check-elf-alignment-unaligned", find: "found unaligned libs elf verification successful objdump load align 2**12 2**14 armeabi-v7a" },
  { area: "Apps", line: "libc++_shared.so is not 16 KB aligned", means: "A dependency shipped the NDK C++ runtime. Find which one, then update it.", to: "/check/16kb-page-size/libc-shared-so-16kb", find: "libc++_shared.so libc shared c++ runtime ndk stl pickfirst pdfium 16kb aligned" },
  { area: "Apps", line: "libsqlite3.so is not 16 KB aligned", means: "16 KB support starts at sqlite3_flutter_libs 0.5.25. 0.6.0+eol only retires the package.", to: "/check/16kb-page-size/libsqlite3-so-16kb", find: "libsqlite3.so sqlite3_flutter_libs sqlite3-native-library sqlite flutter 16kb aligned" },
  { area: "Apps", line: "libbarhopper_v3.so / libimage_processing_util_jni.so not 16 KB aligned", means: "ML Kit barcode and CameraX. mobile_scanner 6.0.11 or newer.", to: "/check/16kb-page-size/libbarhopper-v3-so-16kb", find: "libbarhopper_v3.so libimage_processing_util_jni.so libsurface_util_jni mlkit barcode camerax mobile_scanner 16kb" },
  { area: "Apps", line: "libmodpdfium.so / libjniPdfium.so not 16 KB aligned", means: "One PDF engine, five files. flutter_pdfview 1.4.5 swaps them out.", to: "/check/16kb-page-size/libmodpdfium-so-16kb", find: "libmodpdfium.so libjnipdfium.so libmodft2.so libmodpng.so pdfium pdfium-android flutter_pdfview pdf 16kb" },
  { area: "Apps", line: "Mac app signed with an old Developer ID certificate", means: "What stops working on 1 Feb 2027, and what doesn't.", to: w("developer-id-1-feb-2027"), find: "apple notarization notarytool codesign gatekeeper g2 expired macos" },
];
