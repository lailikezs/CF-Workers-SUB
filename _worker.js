
// 部署完成后在网址后面加上这个，获取自建节点和机场聚合节点，/?token=auto或/auto或

let mytoken = 'auto';
let guestToken = ''; //可以随便取，或者uuid生成，https://1024tools.com/uuid
let BotToken = ''; //可以为空，或者@BotFather中输入/start，/newbot，并关注机器人
let ChatID = ''; //可以为空，或者@userinfobot中获取，/start
let TG = 0; //小白勿动， 开发者专用，1 为推送所有的访问信息，0 为不推送订阅转换后端的访问信息与异常访问
let FileName = 'CF-Workers-SUB';
let SUBUpdateTime = 6; //自定义订阅更新时间，单位小时
let total = 99;//TB
let timestamp = 4102329600000;//2099-12-31

//节点链接 + 订阅链接
let MainData = `
https://cfxr.eu.org/getSub
`;

let urls = [];
let subConverter = "SUBAPI.cmliussss.net"; //在线订阅转换后端，目前使用CM的订阅转换功能。支持自建psub 可自行搭建https://github.com/bulianglin/psub
let subConfig = "https://raw.githubusercontent.com/cmliu/ACL4SSR/main/Clash/config/ACL4SSR_Online_MultiCountry.ini"; //订阅配置文件
let subProtocol = 'https';

export default {
	async fetch(request, env) {
		const userAgentHeader = request.headers.get('User-Agent');
		const userAgent = userAgentHeader ? userAgentHeader.toLowerCase() : "null";
		const url = new URL(request.url);
		const token = url.searchParams.get('token');
		mytoken = env.TOKEN || mytoken;
		BotToken = env.TGTOKEN || BotToken;
		ChatID = env.TGID || ChatID;
		TG = env.TG || TG;
		subConverter = env.SUBAPI || subConverter;
		if (subConverter.includes("http://")) {
			subConverter = subConverter.split("//")[1];
			subProtocol = 'http';
		} else {
			subConverter = subConverter.split("//")[1] || subConverter;
		}
		subConfig = env.SUBCONFIG || subConfig;
		FileName = env.SUBNAME || FileName;

		const currentDate = new Date();
		currentDate.setHours(0, 0, 0, 0);
		const timeTemp = Math.ceil(currentDate.getTime() / 1000);
		const fakeToken = await MD5MD5(`${mytoken}${timeTemp}`);
		guestToken = env.GUESTTOKEN || env.GUEST || guestToken;
		if (!guestToken) guestToken = await MD5MD5(mytoken);
		const 访客订阅 = guestToken;
		//console.log(`${fakeUserID}\n${fakeHostName}`); // 打印fakeID

		let UD = Math.floor(((timestamp - Date.now()) / timestamp * total * 1099511627776) / 2);
		total = total * 1099511627776;
		let expire = Math.floor(timestamp / 1000);
		SUBUpdateTime = env.SUBUPTIME || SUBUpdateTime;

		if (!([mytoken, fakeToken, 访客订阅].includes(token) || url.pathname == ("/" + mytoken) || url.pathname.includes("/" + mytoken + "?"))) {
			if (TG == 1 && url.pathname !== "/" && url.pathname !== "/favicon.ico") await sendMessage(`#异常访问 ${FileName}`, request.headers.get('CF-Connecting-IP'), `UA: ${userAgent}</tg-spoiler>\n域名: ${url.hostname}\n<tg-spoiler>入口: ${url.pathname + url.search}</tg-spoiler>`);
			if (env.URL302) return Response.redirect(env.URL302, 302);
			else if (env.URL) return await proxyURL(env.URL, url);
			else return new Response(await nginx(), {
				status: 200,
				headers: {
					'Content-Type': 'text/html; charset=UTF-8',
				},
			});
		} else {
			if (env.KV) {
				await 迁移地址列表(env, 'LINK.txt');
				if (userAgent.includes('mozilla') && !url.search) {
					await sendMessage(`#编辑订阅 ${FileName}`, request.headers.get('CF-Connecting-IP'), `UA: ${userAgentHeader}</tg-spoiler>\n域名: ${url.hostname}\n<tg-spoiler>入口: ${url.pathname + url.search}</tg-spoiler>`);
					return await manualFormatsKV(request, env, 访客订阅, url);
				} else {
					const manualConfig = await env.KV.get('FORMATS.json');
					if (manualConfig) {
						try {
							const formats = JSON.parse(manualConfig);
							let format = url.searchParams.has('b64') || url.searchParams.has('base64') ? 'base64' :
								url.searchParams.has('clash') ? 'clash' :
								(url.searchParams.has('sb') || url.searchParams.has('singbox')) ? 'singbox' :
								url.searchParams.has('surge') ? 'surge' :
								url.searchParams.has('quanx') ? 'quanx' : url.searchParams.has('loon') ? 'loon' : '';
							if (!format && !(userAgent.includes('null') || userAgent.includes('mozilla'))) {
								if (userAgent.includes('sing-box') || userAgent.includes('singbox')) format = 'singbox';
								else if (userAgent.includes('surge')) format = 'surge';
								else if (userAgent.includes('quantumult')) format = 'quanx';
								else if (userAgent.includes('loon')) format = 'loon';
								else if (userAgent.includes('clash') || userAgent.includes('meta') || userAgent.includes('mihomo')) format = 'clash';
							}
							if (!format) format = 'base64';
							if (typeof formats[format] === 'string' && formats[format].trim()) {
								const manualHeaders = { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store, no-cache, must-revalidate', 'profile-update-interval': String(SUBUpdateTime), 'profile-web-page-url': request.url.split('?')[0] };
								if (format === 'surge') manualHeaders['content-disposition'] = getContentDisposition(getSurgeFileName());
								return new Response(formats[format], { headers: manualHeaders });
							}
							return new Response('该订阅格式尚未配置，请打开管理面板填写后保存。', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
						} catch (e) { console.log('读取手动订阅配置失败:', e); }
					}
					MainData = await env.KV.get('LINK.txt') || MainData;
				}
			} else {
				MainData = env.LINK || MainData;
				if (env.LINKSUB) urls = await ADD(env.LINKSUB);
			}
			let 重新汇总所有链接 = await ADD(MainData + '\n' + urls.join('\n'));
			let 自建节点 = "";
			let 订阅链接 = "";
			for (let x of 重新汇总所有链接) {
				if (x.toLowerCase().startsWith('http')) {
					订阅链接 += x + '\n';
				} else {
					自建节点 += x + '\n';
				}
			}
			MainData = 自建节点;
			urls = await ADD(订阅链接);
			await sendMessage(`#获取订阅 ${FileName}`, request.headers.get('CF-Connecting-IP'), `UA: ${userAgentHeader}</tg-spoiler>\n域名: ${url.hostname}\n<tg-spoiler>入口: ${url.pathname + url.search}</tg-spoiler>`);
			const isSubConverterRequest = request.headers.get('subconverter-request') || request.headers.get('subconverter-version') || userAgent.includes('subconverter');
			let 订阅格式 = 'base64';
			if (!(userAgent.includes('null') || isSubConverterRequest || userAgent.includes('nekobox') || userAgent.includes(('CF-Workers-SUB').toLowerCase()))) {
				if (userAgent.includes('sing-box') || userAgent.includes('singbox') || url.searchParams.has('sb') || url.searchParams.has('singbox')) {
					订阅格式 = 'singbox';
				} else if (userAgent.includes('surge') || url.searchParams.has('surge')) {
					订阅格式 = 'surge';
				} else if (userAgent.includes('quantumult') || url.searchParams.has('quanx')) {
					订阅格式 = 'quanx';
				} else if (userAgent.includes('loon') || url.searchParams.has('loon')) {
					订阅格式 = 'loon';
				} else if (userAgent.includes('clash') || userAgent.includes('meta') || userAgent.includes('mihomo') || url.searchParams.has('clash')) {
					订阅格式 = 'clash';
				}
			}

			let subConverterUrl;
			let 订阅转换URL = `${url.origin}/${await MD5MD5(fakeToken)}?token=${fakeToken}`;
			//console.log(订阅转换URL);
			let req_data = MainData;

			let 追加UA = 'v2rayn';
			if (url.searchParams.has('b64') || url.searchParams.has('base64')) 订阅格式 = 'base64';
			else if (url.searchParams.has('clash')) 追加UA = 'clash';
			else if (url.searchParams.has('singbox')) 追加UA = 'singbox';
			else if (url.searchParams.has('surge')) 追加UA = 'surge';
			else if (url.searchParams.has('quanx')) 追加UA = 'Quantumult%20X';
			else if (url.searchParams.has('loon')) 追加UA = 'Loon';

			const 订阅链接数组 = [...new Set(urls)].filter(item => item?.trim?.()); // 去重
			if (订阅链接数组.length > 0) {
				const 请求订阅响应内容 = await getSUB(订阅链接数组, request, 追加UA, userAgentHeader);
				console.log(请求订阅响应内容);
				req_data += 请求订阅响应内容[0].join('\n');
				订阅转换URL += "|" + 请求订阅响应内容[1];
				if (订阅格式 == 'base64' && !isSubConverterRequest && 请求订阅响应内容[1].includes('://')) {
					subConverterUrl = `${subProtocol}://${subConverter}/sub?target=mixed&url=${encodeURIComponent(请求订阅响应内容[1])}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false&new_name=true`;
					try {
						const subConverterResponse = await fetch(subConverterUrl, { headers: { 'User-Agent': 'v2rayN/CF-Workers-SUB  (https://github.com/cmliu/CF-Workers-SUB)' } });
						if (subConverterResponse.ok) {
							const subConverterContent = await subConverterResponse.text();
							req_data += '\n' + atob(subConverterContent);
						}
					} catch (error) {
						console.log('订阅转换请回base64失败，检查订阅转换后端是否正常运行');
					}
				}
			}

			if (env.WARP) 订阅转换URL += "|" + (await ADD(env.WARP)).join("|");
			//修复中文错误
			const utf8Encoder = new TextEncoder();
			const encodedData = utf8Encoder.encode(req_data);
			//const text = String.fromCharCode.apply(null, encodedData);
			const utf8Decoder = new TextDecoder();
			const text = utf8Decoder.decode(encodedData);

			//去重
			const uniqueLines = new Set(text.split('\n'));
			const result = [...uniqueLines].join('\n');
			//console.log(result);

			let base64Data;
			try {
				base64Data = btoa(result);
			} catch (e) {
				function encodeBase64(data) {
					const binary = new TextEncoder().encode(data);
					let base64 = '';
					const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

					for (let i = 0; i < binary.length; i += 3) {
						const byte1 = binary[i];
						const byte2 = binary[i + 1] || 0;
						const byte3 = binary[i + 2] || 0;

						base64 += chars[byte1 >> 2];
						base64 += chars[((byte1 & 3) << 4) | (byte2 >> 4)];
						base64 += chars[((byte2 & 15) << 2) | (byte3 >> 6)];
						base64 += chars[byte3 & 63];
					}

					const padding = 3 - (binary.length % 3 || 3);
					return base64.slice(0, base64.length - padding) + '=='.slice(0, padding);
				}

				base64Data = encodeBase64(result)
			}

			// 构建响应头对象
			const responseHeaders = {
				"content-type": "text/plain; charset=utf-8",
				"Profile-Update-Interval": `${SUBUpdateTime}`,
				"Profile-web-page-url": request.url.includes('?') ? request.url.split('?')[0] : request.url,
				"Cache-Control": "no-store, no-cache, must-revalidate",
				"Pragma": "no-cache",
				//"Subscription-Userinfo": `upload=${UD}; download=${UD}; total=${total}; expire=${expire}`,
			};

			if (订阅格式 == 'surge') responseHeaders["Content-Disposition"] = getContentDisposition(getSurgeFileName());

			if (订阅格式 == 'base64' || token == fakeToken) {
				return new Response(base64Data, { headers: responseHeaders });
			} else if (订阅格式 == 'clash') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=clash&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false&new_name=true`;
			} else if (订阅格式 == 'singbox') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=singbox&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false&new_name=true`;
			} else if (订阅格式 == 'surge') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=surge&ver=4&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false&new_name=true`;
			} else if (订阅格式 == 'quanx') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=quanx&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false&udp=true`;
			} else if (订阅格式 == 'loon') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=loon&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false`;
			}
			//console.log(订阅转换URL);
			try {
				const subConverterResponse = await fetch(subConverterUrl, { headers: { 'User-Agent': userAgentHeader } });//订阅转换
				if (!subConverterResponse.ok) return new Response(base64Data, { headers: responseHeaders });
				let subConverterContent = await subConverterResponse.text();
				if (订阅格式 == 'clash') subConverterContent = await clashFix(subConverterContent);
				// 只有非浏览器订阅才会返回SUBNAME
				if (订阅格式 !== 'surge' && !userAgent.includes('mozilla')) responseHeaders["Content-Disposition"] = `attachment; filename*=utf-8''${encodeURIComponent(FileName)}`;
				return new Response(subConverterContent, { headers: responseHeaders });
			} catch (error) {
				return new Response(base64Data, { headers: responseHeaders });
			}
		}
	}
};

async function ADD(envadd) {
	var addtext = envadd.replace(/[	"'|\r\n]+/g, '\n').replace(/\n+/g, '\n');	// 替换为换行
	//console.log(addtext);
	if (addtext.charAt(0) == '\n') addtext = addtext.slice(1);
	if (addtext.charAt(addtext.length - 1) == '\n') addtext = addtext.slice(0, addtext.length - 1);
	const add = addtext.split('\n');
	//console.log(add);
	return add;
}

async function nginx() {
	return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark"><title>服务已就绪</title>
<style>
:root{color-scheme:light dark;--bg:#f4f6fb;--panel:#fff;--fg:#172033;--muted:#69758a;--line:#e5e9f2;--accent:#625bf6}
@media(prefers-color-scheme:dark){:root{--bg:#0b1020;--panel:#151d30;--fg:#edf1fb;--muted:#9ba8bd;--line:#29344b}}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--accent) 13%,transparent),transparent 55%),var(--bg);font:15px/1.7 system-ui,-apple-system,"Segoe UI","PingFang SC",sans-serif;color:var(--fg)}
main{width:min(100%,520px);padding:42px;border:1px solid var(--line);border-radius:24px;background:var(--panel);box-shadow:0 24px 70px #00000012;text-align:center}.mark{width:58px;height:58px;margin:0 auto 20px;display:grid;place-items:center;border-radius:18px;background:linear-gradient(135deg,#716bff,#25b8d8);color:white;font-size:28px}h1{margin:0 0 8px;font-size:25px;letter-spacing:-.5px}p{margin:0;color:var(--muted)}.status{display:inline-flex;align-items:center;gap:8px;margin-top:26px;padding:8px 13px;border:1px solid var(--line);border-radius:999px;font-size:13px;color:var(--muted)}.dot{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 4px #22c55e20}
</style></head><body><main><div class="mark">⌁</div><h1>服务已就绪</h1><p>订阅服务正在运行。请通过专属订阅入口访问管理面板。</p><div class="status"><span class="dot"></span> Cloudflare Worker 正常响应</div></main></body></html>`;
}

async function sendMessage(type, ip, add_data = "") {
	if (BotToken !== '' && ChatID !== '') {
		let msg = "";
		const response = await fetch(`http://ip-api.com/json/${ip}?lang=zh-CN`);
		if (response.status == 200) {
			const ipInfo = await response.json();
			msg = `${type}\nIP: ${ip}\n国家: ${ipInfo.country}\n<tg-spoiler>城市: ${ipInfo.city}\n组织: ${ipInfo.org}\nASN: ${ipInfo.as}\n${add_data}`;
		} else {
			msg = `${type}\nIP: ${ip}\n<tg-spoiler>${add_data}`;
		}

		let url = "https://api.telegram.org/bot" + BotToken + "/sendMessage?chat_id=" + ChatID + "&parse_mode=HTML&text=" + encodeURIComponent(msg);
		return fetch(url, {
			method: 'get',
			headers: {
				'Accept': 'text/html,application/xhtml+xml,application/xml;',
				'Accept-Encoding': 'gzip, deflate, br',
				'User-Agent': 'Mozilla/5.0 Chrome/90.0.4430.72'
			}
		});
	}
}

function base64Decode(str) {
	const bytes = new Uint8Array(atob(str).split('').map(c => c.charCodeAt(0)));
	const decoder = new TextDecoder('utf-8');
	return decoder.decode(bytes);
}

async function MD5MD5(text) {
	const encoder = new TextEncoder();

	const firstPass = await crypto.subtle.digest('MD5', encoder.encode(text));
	const firstPassArray = Array.from(new Uint8Array(firstPass));
	const firstHex = firstPassArray.map(b => b.toString(16).padStart(2, '0')).join('');

	const secondPass = await crypto.subtle.digest('MD5', encoder.encode(firstHex.slice(7, 27)));
	const secondPassArray = Array.from(new Uint8Array(secondPass));
	const secondHex = secondPassArray.map(b => b.toString(16).padStart(2, '0')).join('');

	return secondHex.toLowerCase();
}

function clashFix(content) {
	if (content.includes('wireguard') && !content.includes('remote-dns-resolve')) {
		let lines;
		if (content.includes('\r\n')) {
			lines = content.split('\r\n');
		} else {
			lines = content.split('\n');
		}

		let result = "";
		for (let line of lines) {
			if (line.includes('type: wireguard')) {
				const 备改内容 = `, mtu: 1280, udp: true`;
				const 正确内容 = `, mtu: 1280, remote-dns-resolve: true, udp: true`;
				result += line.replace(new RegExp(备改内容, 'g'), 正确内容) + '\n';
			} else {
				result += line + '\n';
			}
		}

		content = result;
	}
	return content;
}

async function proxyURL(proxyURL, url) {
	const URLs = await ADD(proxyURL);
	const fullURL = URLs[Math.floor(Math.random() * URLs.length)];

	// 解析目标 URL
	let parsedURL = new URL(fullURL);
	console.log(parsedURL);
	// 提取并可能修改 URL 组件
	let URLProtocol = parsedURL.protocol.slice(0, -1) || 'https';
	let URLHostname = parsedURL.hostname;
	let URLPathname = parsedURL.pathname;
	let URLSearch = parsedURL.search;

	// 处理 pathname
	if (URLPathname.charAt(URLPathname.length - 1) == '/') {
		URLPathname = URLPathname.slice(0, -1);
	}
	URLPathname += url.pathname;

	// 构建新的 URL
	let newURL = `${URLProtocol}://${URLHostname}${URLPathname}${URLSearch}`;

	// 反向代理请求
	let response = await fetch(newURL);

	// 创建新的响应
	let newResponse = new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers: response.headers
	});

	// 添加自定义头部，包含 URL 信息
	//newResponse.headers.set('X-Proxied-By', 'Cloudflare Worker');
	//newResponse.headers.set('X-Original-URL', fullURL);
	newResponse.headers.set('X-New-URL', newURL);

	return newResponse;
}

async function getSUB(api, request, 追加UA, userAgentHeader) {
	if (!api || api.length === 0) {
		return [];
	} else api = [...new Set(api)]; // 去重
	let newapi = "";
	let 订阅转换URLs = "";
	let 异常订阅 = "";
	const controller = new AbortController(); // 创建一个AbortController实例，用于取消请求
	const timeout = setTimeout(() => {
		controller.abort(); // 2秒后取消所有请求
	}, 2000);

	try {
		// 使用Promise.allSettled等待所有API请求完成，无论成功或失败
		const responses = await Promise.allSettled(api.map(apiUrl => getUrl(request, apiUrl, 追加UA, userAgentHeader, controller.signal).then(response => response.ok ? response.text() : Promise.reject(response))));

		// 遍历所有响应
		const modifiedResponses = responses.map((response, index) => {
			// 检查是否请求成功
			if (response.status === 'rejected') {
				const reason = response.reason;
				if (reason && reason.name === 'AbortError') {
					return {
						status: '超时',
						value: null,
						apiUrl: api[index] // 将原始的apiUrl添加到返回对象中
					};
				}
				console.error(`请求失败: ${api[index]}, 错误信息: ${reason.status} ${reason.statusText}`);
				return {
					status: '请求失败',
					value: null,
					apiUrl: api[index] // 将原始的apiUrl添加到返回对象中
				};
			}
			return {
				status: response.status,
				value: response.value,
				apiUrl: api[index] // 将原始的apiUrl添加到返回对象中
			};
		});

		console.log(modifiedResponses); // 输出修改后的响应数组

		for (const response of modifiedResponses) {
			// 检查响应状态是否为'fulfilled'
			if (response.status === 'fulfilled') {
				const content = await response.value || 'null'; // 获取响应的内容
				if (content.includes('proxies:')) {
					//console.log('Clash订阅: ' + response.apiUrl);
					订阅转换URLs += "|" + response.apiUrl; // Clash 配置
				} else if (content.includes('outbounds"') && content.includes('inbounds"')) {
					//console.log('Singbox订阅: ' + response.apiUrl);
					订阅转换URLs += "|" + response.apiUrl; // Singbox 配置
				} else if (content.includes('://')) {
					//console.log('明文订阅: ' + response.apiUrl);
					newapi += content + '\n'; // 追加内容
				} else if (isValidBase64(content)) {
					//console.log('Base64订阅: ' + response.apiUrl);
					newapi += base64Decode(content) + '\n'; // 解码并追加内容
				} else {
					const 异常订阅LINK = `trojan://CMLiussss@127.0.0.1:8888?security=tls&allowInsecure=1&type=tcp&headerType=none#%E5%BC%82%E5%B8%B8%E8%AE%A2%E9%98%85%20${response.apiUrl.split('://')[1].split('/')[0]}`;
					console.log('异常订阅: ' + 异常订阅LINK);
					异常订阅 += `${异常订阅LINK}\n`;
				}
			}
		}
	} catch (error) {
		console.error(error); // 捕获并输出错误信息
	} finally {
		clearTimeout(timeout); // 清除定时器
	}

	const 订阅内容 = await ADD(newapi + 异常订阅); // 将处理后的内容转换为数组
	// 返回处理后的结果
	return [订阅内容, 订阅转换URLs];
}

async function getUrl(request, targetUrl, 追加UA, userAgentHeader, signal) {
	// 设置自定义 User-Agent
	const newHeaders = new Headers(request.headers);
	newHeaders.set("User-Agent", `${atob('djJyYXlOLzYuNDU=')} cmliu/CF-Workers-SUB ${追加UA}(${userAgentHeader})`);

	// 构建新的请求对象
	const modifiedRequest = new Request(targetUrl, {
		method: request.method,
		headers: newHeaders,
		body: request.method === "GET" ? null : request.body,
		redirect: "follow",
		signal,
		cf: {
			// 忽略SSL证书验证
			insecureSkipVerify: true,
			// 允许自签名证书
			allowUntrusted: true,
			// 禁用证书验证
			validateCertificate: false
		}
	});

	// 输出请求的详细信息
	console.log(`请求URL: ${targetUrl}`);
	console.log(`请求头: ${JSON.stringify([...newHeaders])}`);
	console.log(`请求方法: ${request.method}`);
	console.log(`请求体: ${request.method === "GET" ? null : request.body}`);

	// 发送请求并返回响应
	return fetch(modifiedRequest);
}

function isValidBase64(str) {
	// 先移除所有空白字符(空格、换行、回车等)
	const cleanStr = str.replace(/\s/g, '');
	if (!cleanStr || cleanStr.length % 4 !== 0) return false;
	const base64Regex = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
	if (!base64Regex.test(cleanStr)) return false;
	try { atob(cleanStr); return true; } catch { return false; }
}

async function 迁移地址列表(env, txt = 'ADD.txt') {
	const 旧数据 = await env.KV.get(`/${txt}`);
	const 新数据 = await env.KV.get(txt);

	if (旧数据 && !新数据) {
		// 写入新位置
		await env.KV.put(txt, 旧数据);
		// 删除旧数据
		await env.KV.delete(`/${txt}`);
		return true;
	}
	return false;
}

function escapeHTML(value) {
	return String(value ?? '').replace(/[&<>\"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[char]));
}

function getSurgeFileName() {
	const baseName = String(FileName || 'subscription').replace(/\.conf$/i, '').replace(/[\\/:*?"<>|\r\n]/g, '-').trim() || 'subscription';
	return `${baseName}.conf`;
}

function getContentDisposition(fileName) {
	const asciiName = fileName.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
	return `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

async function manualFormatsKV(request, env, guest, url) {
	const keys = ['base64', 'clash', 'singbox', 'surge', 'quanx', 'loon'];
	if (request.method === 'POST') {
		try {
			const body = await request.json();
			const clean = {};
			for (const key of keys) clean[key] = typeof body[key] === 'string' ? body[key].trim() : '';
			await env.KV.put('FORMATS.json', JSON.stringify(clean));
			return new Response(JSON.stringify({ ok: true, message: '订阅配置已保存' }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
		} catch (error) {
			return new Response(JSON.stringify({ ok: false, message: '保存失败：' + error.message }), { status: 400, headers: { 'content-type': 'application/json; charset=utf-8' } });
		}
	}
	let data = {};
	try { data = JSON.parse(await env.KV.get('FORMATS.json') || '{}'); } catch {}
	const labels = { base64: 'Base64 / 通用节点', clash: 'Clash / Mihomo', singbox: ' sing-box', surge: 'Surge', quanx: 'Quantumult X', loon: 'Loon' };
	const desc = { base64: '填写已经整理好的 Base64 订阅内容或通用节点链接。', clash: '填写完整 Clash / Mihomo YAML 配置。', singbox: '填写完整 sing-box JSON 配置。', surge: '填写 Surge 配置内容。', quanx: '填写 Quantumult X 配置内容。', loon: '填写 Loon 配置内容。' };
	const esc = value => escapeHTML(value || '');
	const fields = keys.map((key, i) => `<section class="format-card"><div class="format-head"><div><span class="format-index">0${i+1}</span><h2>${labels[key]}</h2><p>${desc[key]}</p></div><span class="format-state" id="state-${key}">${data[key] ? '已填写' : '未填写'}</span></div><textarea spellcheck="false" autocapitalize="off" autocomplete="off" class="editor" id="f-${key}" placeholder="在这里粘贴 ${labels[key]} 订阅内容">${esc(data[key])}</textarea><div class="field-foot"><span>独立保存 · 不会调用在线订阅转换后端</span><span id="count-${key}">${(data[key] || '').length} 字符</span></div></section>`).join('');
	const origin = url.origin;
	const urls = [{k:'base64',q:'b64'},{k:'clash',q:'clash'},{k:'singbox',q:'sb'},{k:'surge',q:'surge'},{k:'quanx',q:'quanx'},{k:'loon',q:'loon'}];
	const subscriptionLinks = Object.fromEntries(urls.map(x => [x.k, `${origin}/${x.k === 'surge' ? encodeURIComponent(getSurgeFileName()) : ''}?token=${encodeURIComponent(mytoken)}&${x.q}`]));
	const links = urls.map(x => { const link = subscriptionLinks[x.k]; return `<div class="link-row-wrap"><div class="link-row"><div class="link-info"><b>${labels[x.k]}</b><small>${link}</small></div><div class="link-actions"><button class="secondary" onclick="toggleQR('${x.k}')">二维码</button><button onclick="copyLink('${link}')">复制链接</button></div></div><div class="qr-panel" id="qr-${x.k}" hidden><div class="qr-code" id="qr-code-${x.k}"></div><div><b>${labels[x.k]} 订阅二维码</b><p>使用客户端扫码添加订阅</p><button class="secondary" onclick="downloadQR('${x.k}')">保存二维码</button></div></div></div>`; }).join('');
	const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${esc(FileName)} · 订阅控制台</title><style>
:root{color-scheme:light dark;--bg:#f4f6fb;--panel:#fff;--text:#182033;--muted:#788197;--line:#e7eaf1;--accent:#635bff;--soft:#f0efff;--green:#15966a;--shadow:0 16px 48px rgba(32,42,75,.07)}@media(prefers-color-scheme:dark){:root{--bg:#0c1020;--panel:#151b2d;--text:#eef1ff;--muted:#9aa4bd;--line:#293149;--soft:#252342;--shadow:0 16px 48px rgba(0,0,0,.2)}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:14px/1.6 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif}.shell{max-width:1080px;margin:auto;padding:38px 22px 70px}.top{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:32px}.brand{display:flex;align-items:center;gap:13px}.logo{width:54px;height:54px;flex:0 0 54px;border-radius:16px;background:#fff;display:grid;place-items:center;overflow:hidden;box-shadow:0 8px 22px rgba(45,55,90,.12);border:1px solid var(--line)}.logo img{width:100%;height:100%;object-fit:contain;padding:3px}.eyebrow{font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:var(--muted);font-weight:700}.brand h1{font-size:19px;margin:1px 0 0;letter-spacing:-.4px}.pill{border:1px solid var(--line);border-radius:999px;padding:7px 12px;color:var(--muted);font-size:12px}.hero{padding:28px 30px;border:1px solid var(--line);border-radius:24px;background:linear-gradient(120deg,var(--panel),var(--soft));box-shadow:var(--shadow);margin-bottom:24px}.hero h2{font-size:25px;letter-spacing:-.8px;margin:0 0 7px}.hero p{color:var(--muted);margin:0;max-width:680px}.section-title{display:flex;justify-content:space-between;align-items:end;margin:30px 2px 14px}.section-title h2{font-size:16px;margin:0}.section-title p{color:var(--muted);font-size:12px;margin:3px 0 0}.formats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.format-card,.links{background:var(--panel);border:1px solid var(--line);border-radius:19px;padding:19px;box-shadow:var(--shadow);min-width:0}.format-head{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;margin-bottom:13px}.format-head h2{display:inline;font-size:15px;margin:0}.format-index{font-size:10px;color:var(--accent);font-weight:800;margin-right:8px;letter-spacing:1px}.format-head p{font-size:12px;color:var(--muted);margin:4px 0 0}.format-state{font-size:11px;color:var(--green);background:color-mix(in srgb,var(--green) 10%,transparent);border-radius:99px;padding:4px 9px;white-space:nowrap}.editor{width:100%;min-height:180px;resize:vertical;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--text);padding:13px;font:12px/1.65 ui-monospace,SFMono-Regular,Consolas,monospace;outline:none;transition:border .2s}.editor:focus{border-color:var(--accent);box-shadow:0 0 0 3px #635bff18}.field-foot{display:flex;justify-content:space-between;gap:8px;color:var(--muted);font-size:11px;margin-top:8px}.actions{position:sticky;bottom:16px;display:flex;justify-content:flex-end;align-items:center;gap:12px;margin-top:22px;padding:12px 14px;border:1px solid var(--line);border-radius:16px;background:color-mix(in srgb,var(--panel) 90%,transparent);backdrop-filter:blur(16px);box-shadow:var(--shadow)}.status{color:var(--muted);font-size:12px;margin-right:auto}button{border:0;border-radius:11px;padding:10px 17px;font-weight:650;cursor:pointer;background:var(--accent);color:white;transition:transform .15s,opacity .15s}button:hover{transform:translateY(-1px)}button:disabled{opacity:.55;cursor:wait}.secondary{background:var(--soft);color:var(--text);border:1px solid var(--line)}.link-row-wrap{border-bottom:1px solid var(--line)}.link-row-wrap:last-child{border:0}.link-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 0}.link-info{min-width:0}.link-actions{display:flex;gap:8px;flex-shrink:0}.qr-panel{display:flex;align-items:center;gap:18px;padding:12px 14px 18px;margin-bottom:8px;border-radius:14px;background:var(--bg);border:1px solid var(--line)}.qr-panel[hidden]{display:none}.qr-code{width:156px;height:156px;padding:8px;background:#fff;border-radius:10px;display:grid;place-items:center;flex-shrink:0}.qr-code img,.qr-code canvas{max-width:140px!important;max-height:140px!important}.qr-panel p{color:var(--muted);font-size:12px;margin:4px 0 10px}.link-row button{padding:7px 12px;font-size:11px;flex-shrink:0}.link-row b{display:block;font-size:13px}.link-row small{display:block;color:var(--muted);font:11px ui-monospace,monospace;overflow-wrap:anywhere;margin-top:3px}.link-row button{padding:7px 12px;font-size:11px;flex-shrink:0}.notice{margin-top:18px;color:var(--muted);font-size:12px}.toast{position:fixed;bottom:28px;left:50%;transform:translate(-50%,20px);opacity:0;background:#20263a;color:#fff;padding:10px 16px;border-radius:12px;transition:.2s;pointer-events:none}.toast.show{opacity:1;transform:translate(-50%,0)}@media(max-width:720px){.shell{padding:22px 14px 55px}.formats{grid-template-columns:1fr}.hero{padding:23px 20px}.hero h2{font-size:21px}.top{align-items:flex-start}.pill{font-size:10px}.editor{min-height:160px}.actions{bottom:8px}.link-row small{max-width:230px}.link-actions{gap:6px}.qr-panel{align-items:flex-start}.qr-code{width:132px;height:132px}.qr-code img,.qr-code canvas{max-width:116px!important;max-height:116px!important}}
</style></head><body><main class="shell"><header class="top"><div class="brand"><div class="logo"><img src="https://cloud.20050626.xyz/file/file/1797848479812_image.png" alt="Logo"></div><div><div class="eyebrow">WORKERS SUBSCRIPTION HUB</div><h1>${esc(FileName)} <span style="color:var(--muted);font-weight:400">/ 控制台</span></h1></div></div><span class="pill">● KV 已连接 · 手动模式</span></header><section class="hero"><div class="eyebrow">YOUR SUBSCRIPTIONS, YOUR RULES</div><h2>分别管理每一种订阅格式</h2><p>不再依赖在线转换后端。将各客户端已经生成好的订阅内容分别粘贴到对应编辑框，保存后即可通过专属链接获取。</p></section><div class="section-title"><div><h2>订阅内容</h2><p>每种格式独立填写、独立保存，留空代表该格式暂不可用。</p></div><span class="pill">6 种格式</span></div><div class="formats">${fields}</div><div class="actions"><span class="status" id="saveStatus">修改会在点击保存后写入 Cloudflare KV</span><button class="secondary" onclick="clearAll()">清空全部</button><button id="saveBtn" onclick="saveAll()">保存所有配置 ↗</button></div><div class="section-title"><div><h2>专属订阅链接</h2><p>复制对应链接，添加到相应客户端。</p></div></div><section class="links">${links}</section><p class="notice">提示：此模式返回你手动填写的原始内容，不会自动转换格式；请确保粘贴的内容与客户端格式匹配。访客订阅入口仍使用原有 GUEST TOKEN 机制。</p></main><div class="toast" id="toast"></div><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js" referrerpolicy="no-referrer"></script><script>
const keys=${JSON.stringify(keys)};function toast(t){let e=document.getElementById('toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),1800)}keys.forEach(k=>{let e=document.getElementById('f-'+k);e.addEventListener('input',()=>{document.getElementById('count-'+k).textContent=e.value.length+' 字符';document.getElementById('state-'+k).textContent=e.value.trim()?'待保存':'未填写'})});async function saveAll(){let b=document.getElementById('saveBtn'),s=document.getElementById('saveStatus');b.disabled=true;b.textContent='正在保存…';try{let data={};keys.forEach(k=>data[k]=document.getElementById('f-'+k).value);let r=await fetch(location.href,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data),cache:'no-store'});let j=await r.json();if(!r.ok||!j.ok)throw Error(j.message||'保存失败');s.textContent='已保存 · '+new Date().toLocaleString();keys.forEach(k=>document.getElementById('state-'+k).textContent=data[k].trim()?'已填写':'未填写');toast('配置已安全保存到 KV')}catch(e){s.textContent=e.message;toast(e.message)}finally{b.disabled=false;b.textContent='保存所有配置 ↗'}}function clearAll(){if(!confirm('确定清空全部格式的订阅内容吗？'))return;keys.forEach(k=>{document.getElementById('f-'+k).value='';document.getElementById('count-'+k).textContent='0 字符';document.getElementById('state-'+k).textContent='未填写'});toast('内容已清空，请点击保存生效')}const subLinks=${JSON.stringify(subscriptionLinks)};function toggleQR(k){const panel=document.getElementById('qr-'+k);panel.hidden=!panel.hidden;if(!panel.hidden){const target=document.getElementById('qr-code-'+k);if(!target.dataset.ready){if(typeof QRCode==='undefined'){target.textContent='二维码组件加载失败，请检查网络';return;}new QRCode(target,{text:subLinks[k],width:140,height:140,colorDark:'#111827',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});target.dataset.ready='1';}}}function downloadQR(k){const box=document.getElementById('qr-code-'+k),img=box.querySelector('img'),canvas=box.querySelector('canvas');const src=img?.src||canvas?.toDataURL('image/png');if(!src){toast('二维码尚未生成');return;}const a=document.createElement('a');a.href=src;a.download='subscription-'+k+'-qr.png';a.click();}async function copyLink(t){try{await navigator.clipboard.writeText(t);toast('订阅链接已复制')}catch(e){prompt('复制订阅链接',t)}}
</script></body></html>`;
	return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store, no-cache, must-revalidate', 'x-content-type-options': 'nosniff' } });
}

async function KV(request, env, txt = 'ADD.txt', guest) {
	const url = new URL(request.url);
	try {
		// POST请求处理
		if (request.method === "POST") {
			if (!env.KV) return new Response("未绑定KV空间", { status: 400 });
			try {
				const content = await request.text();
				await env.KV.put(txt, content);
				return new Response("保存成功");
			} catch (error) {
				console.error('保存KV时发生错误:', error);
				return new Response("保存失败: " + error.message, { status: 500 });
			}
		}

		// GET请求部分
		let content = '';
		let hasKV = !!env.KV;

		if (hasKV) {
			try {
				content = await env.KV.get(txt) || '';
			} catch (error) {
				console.error('读取KV时发生错误:', error);
				content = '读取数据时发生错误: ' + error.message;
			}
		}

					const safeFileName = escapeHTML(FileName);
			const safeGuest = escapeHTML(guest);
			const safeSubConfig = escapeHTML(subConfig);
			const safeSubConverter = escapeHTML(`${subProtocol}://${subConverter}`);
			const safeUserAgent = escapeHTML(request.headers.get('User-Agent'));
			const tokenPath = encodeURIComponent(mytoken);
			const guestTokenQuery = encodeURIComponent(guest);
			const surgeFilePath = encodeURIComponent(getSurgeFileName());
			const html = `
				<!DOCTYPE html>
				<html lang="zh-CN">
					<head>
						<title>${safeFileName} 订阅中心</title>
						<meta charset="utf-8">
						<meta name="viewport" content="width=device-width, initial-scale=1">
						<style>

							:root{
								--bg:#eef2f7; --card:#ffffff; --text:#0f172a; --muted:#64748b;
								--border:#e2e8f0; --soft:#eef2ff; --accent:#6366f1; --accent2:#0ea5e9;
								--qr-bg:#ffffff;
								--shadow:0 1px 3px rgba(15,23,42,.08),0 10px 30px rgba(15,23,42,.07);
								--radius:16px;
							}
							@media (prefers-color-scheme: dark){
								:root{
									--bg:#0b1120; --card:#162032; --text:#e2e8f0; --muted:#94a3b8;
									--border:#243049; --soft:#1e293b; --qr-bg:#ffffff;
									--shadow:0 1px 3px rgba(0,0,0,.45),0 10px 30px rgba(0,0,0,.35);
								}
							}
							*{box-sizing:border-box}
							body{
								margin:0; padding:0 16px 48px;
								min-height:100vh;
								font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
								color:var(--text);
								background:linear-gradient(160deg,var(--bg) 0%,var(--soft) 100%);
								line-height:1.6; font-size:14px;
							}
							.wrap{max-width:980px;margin:0 auto}
							.hero{text-align:center;padding:44px 0 28px}
							.hero-icon{
								width:56px;height:56px;margin:0 auto 14px;border-radius:18px;
								display:flex;align-items:center;justify-content:center;
								font-size:28px;color:#fff;
								background:linear-gradient(135deg,var(--accent),var(--accent2));
								box-shadow:var(--shadow);
							}
							.hero h1{margin:0 0 8px;font-size:26px;letter-spacing:.5px}
							.hero p{margin:0;color:var(--muted);font-size:14px}
							.card{
								background:var(--card);border:1px solid var(--border);border-radius:var(--radius);
								box-shadow:var(--shadow);padding:22px;margin:18px 0;
							}
							.card-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:16px;flex-wrap:wrap}
							.card-head h2{margin:0;font-size:17px}
							.hint{color:var(--muted);font-size:12.5px}
							.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
							.sub-card{
								border:1px solid var(--border);border-radius:14px;padding:16px;background:var(--bg);
								display:flex;flex-direction:column;gap:10px;transition:transform .15s ease,box-shadow .15s ease;
							}
							.sub-card:hover{transform:translateY(-2px);box-shadow:var(--shadow)}
							.sub-top{display:flex;align-items:center;justify-content:space-between}
							.badge{
								font-size:12px;font-weight:600;color:var(--accent);
								background:var(--soft);border:1px solid var(--border);
								padding:3px 10px;border-radius:999px;
							}
							.copy-btn{
								font:inherit;font-size:12.5px;color:var(--muted);cursor:pointer;
								background:transparent;border:1px solid var(--border);border-radius:8px;padding:5px 12px;
								transition:all .15s ease;
							}
							.copy-btn:hover{color:#fff;background:var(--accent);border-color:var(--accent)}
							.sub-url{
								display:block;cursor:pointer;text-decoration:none;color:var(--text);
								font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;
								word-break:break-all;line-height:1.5;
							}
							.qr{display:flex;justify-content:center;margin-top:4px}
							.qr:empty{display:none}
							.qr img,.qr canvas{background:var(--qr-bg);border-radius:12px;padding:10px;box-shadow:var(--shadow)}
							.toggle{
								margin-top:18px;background:none;border:none;cursor:pointer;font:inherit;
								color:var(--accent);font-size:13.5px;padding:4px 0;
							}
							.toggle:hover{text-decoration:underline}
							.notice{margin-top:14px;padding-top:16px;border-top:1px dashed var(--border)}
							.notice .muted{margin:0 0 14px}
							.muted{color:var(--muted)}
							.meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin:0}
							.meta>div{border:1px solid var(--border);border-radius:12px;padding:14px;background:var(--bg)}
							.meta dt{font-size:12px;color:var(--muted);margin-bottom:6px}
							.meta dd{margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;word-break:break-all}
							.editor{
								width:100%;min-height:260px;resize:vertical;
								border:1px solid var(--border);border-radius:12px;background:var(--bg);color:var(--text);
								padding:14px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
								font-size:13px;line-height:1.6;outline:none;
							}
							.editor:focus{border-color:var(--accent)}
							.save-row{display:flex;align-items:center;gap:14px;margin-top:14px}
							.save-btn{
								font:inherit;font-size:14px;color:#fff;cursor:pointer;border:none;border-radius:10px;
								padding:10px 22px;background:linear-gradient(135deg,var(--accent),var(--accent2));
								box-shadow:var(--shadow);transition:filter .15s ease;
							}
							.save-btn:hover{filter:brightness(1.08)}
							.save-btn:disabled{opacity:.6;cursor:not-allowed}
							.save-status{color:var(--muted);font-size:13px}
							.foot{margin-top:26px;text-align:center;color:var(--muted);font-size:12.5px}
							.foot .ua{margin-top:10px}
							.toast{position:fixed;left:50%;top:28px;transform:translateX(-50%) translateY(-12px);background:#0f172a;color:#fff;padding:10px 18px;border-radius:10px;font-size:13.5px;box-shadow:var(--shadow);opacity:0;pointer-events:none;transition:all .25s ease;z-index:99}
							.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
							@media (prefers-color-scheme: dark){.toast{background:#e2e8f0;color:#0f172a}}

							@media (max-width:600px){
								.hero{padding:30px 0 18px}
								.card{padding:16px}
								.grid{grid-template-columns:1fr}
							}

						</style>
						<script src="https://cdn.jsdelivr.net/npm/@keeex/qrcodejs-kx@1.0.2/qrcode.min.js"></script>
					</head>
					<body>
						<main class="wrap">
							<header class="hero">
								<div class="hero-icon">⌁</div>
								<h1>${safeFileName}</h1>
								<p>点击订阅地址即可复制链接并生成二维码，一条链接适配多种客户端。</p>
							</header>

							<section class="card">
								<div class="card-head"><h2>订阅地址</h2><span class="hint">点击卡片链接复制并生成二维码</span></div>
								<div class="grid">
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">Auto</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/${tokenPath}?sub','qrcode_0')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/${tokenPath}?sub','qrcode_0')" title="https://${url.hostname}/${tokenPath}">https://${url.hostname}/${tokenPath}</a>
							<div id="qrcode_0" class="qr"></div>
						</div>
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">b64</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/${tokenPath}?b64','qrcode_1')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/${tokenPath}?b64','qrcode_1')" title="https://${url.hostname}/${tokenPath}?b64">https://${url.hostname}/${tokenPath}?b64</a>
							<div id="qrcode_1" class="qr"></div>
						</div>
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">clash</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/${tokenPath}?clash','qrcode_2')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/${tokenPath}?clash','qrcode_2')" title="https://${url.hostname}/${tokenPath}?clash">https://${url.hostname}/${tokenPath}?clash</a>
							<div id="qrcode_2" class="qr"></div>
						</div>
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">sb</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/${tokenPath}?sb','qrcode_3')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/${tokenPath}?sb','qrcode_3')" title="https://${url.hostname}/${tokenPath}?sb">https://${url.hostname}/${tokenPath}?sb</a>
							<div id="qrcode_3" class="qr"></div>
						</div>
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">surge</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/${surgeFilePath}?token=${tokenPath}&surge','qrcode_4')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/${surgeFilePath}?token=${tokenPath}&surge','qrcode_4')" title="https://${url.hostname}/${surgeFilePath}?token=${tokenPath}&surge">https://${url.hostname}/${surgeFilePath}?token=${tokenPath}&surge</a>
							<div id="qrcode_4" class="qr"></div>
						</div>
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">loon</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/${tokenPath}?loon','qrcode_5')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/${tokenPath}?loon','qrcode_5')" title="https://${url.hostname}/${tokenPath}?loon">https://${url.hostname}/${tokenPath}?loon</a>
							<div id="qrcode_5" class="qr"></div>
						</div>
								</div>
								<button class="toggle" id="noticeToggle" onclick="toggleNotice()">查看访客订阅 ∨</button>
								<div id="noticeContent" class="notice" style="display: none;">
									<p class="muted">访客订阅只能使用订阅功能，无法查看配置页。<br>GUEST（访客 TOKEN）：<strong>${safeGuest}</strong></p>
									<div class="grid">
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">Auto</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guestTokenQuery}','guest_0')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guestTokenQuery}','guest_0')" title="https://${url.hostname}/sub?token=${guestTokenQuery}">https://${url.hostname}/sub?token=${guestTokenQuery}</a>
							<div id="guest_0" class="qr"></div>
						</div>
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">b64</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guestTokenQuery}&b64','guest_1')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guestTokenQuery}&b64','guest_1')" title="https://${url.hostname}/sub?token=${guestTokenQuery}&b64">https://${url.hostname}/sub?token=${guestTokenQuery}&b64</a>
							<div id="guest_1" class="qr"></div>
						</div>
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">clash</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guestTokenQuery}&clash','guest_2')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guestTokenQuery}&clash','guest_2')" title="https://${url.hostname}/sub?token=${guestTokenQuery}&clash">https://${url.hostname}/sub?token=${guestTokenQuery}&clash</a>
							<div id="guest_2" class="qr"></div>
						</div>
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">sb</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guestTokenQuery}&sb','guest_3')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guestTokenQuery}&sb','guest_3')" title="https://${url.hostname}/sub?token=${guestTokenQuery}&sb">https://${url.hostname}/sub?token=${guestTokenQuery}&sb</a>
							<div id="guest_3" class="qr"></div>
						</div>
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">surge</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/${surgeFilePath}?token=${guestTokenQuery}&surge','guest_4')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/${surgeFilePath}?token=${guestTokenQuery}&surge','guest_4')" title="https://${url.hostname}/${surgeFilePath}?token=${guestTokenQuery}&surge">https://${url.hostname}/${surgeFilePath}?token=${guestTokenQuery}&surge</a>
							<div id="guest_4" class="qr"></div>
						</div>
						<div class="sub-card">
							<div class="sub-top">
								<span class="badge">loon</span>
								<button class="copy-btn" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guestTokenQuery}&loon','guest_5')">复制</button>
							</div>
							<a class="sub-url" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guestTokenQuery}&loon','guest_5')" title="https://${url.hostname}/sub?token=${guestTokenQuery}&loon">https://${url.hostname}/sub?token=${guestTokenQuery}&loon</a>
							<div id="guest_5" class="qr"></div>
						</div>
									</div>
								</div>
							</section>

							<section class="card">
								<div class="card-head"><h2>订阅转换配置</h2></div>
								<dl class="meta">
									<div><dt>SUBAPI（转换后端）</dt><dd>${safeSubConverter}</dd></div>
									<div><dt>SUBCONFIG（配置文件）</dt><dd>${safeSubConfig}</dd></div>
								</dl>
							</section>

							<section class="card">
								<div class="card-head"><h2>${safeFileName} 汇聚订阅编辑</h2></div>
								${hasKV ? `
								<textarea class="editor" placeholder="${decodeURIComponent(atob('TElOSyVFNyVBNCVCQSVFNCVCRSU4QiVFRiVCQyU4OCVFNCVCOCU4MCVFOCVBMSU4QyVFNCVCOCU4MCVFNCVCOCVBQSVFOCU4QSU4MiVFNyU4MiVCOSVFOSU5MyVCRSVFNiU4RSVBNSVFNSU4RCVCMyVFNSU4RiVBRiVFRiVCQyU4OSVFRiVCQyU5QQp2bGVzcyUzQSUyRiUyRjI0NmFhNzk1LTA2MzctNGY0Yy04ZjY0LTJjOGZiMjRjMWJhZCU0MDEyNy4wLjAuMSUzQTEyMzQlM0ZlbmNyeXB0aW9uJTNEbm9uZSUyNnNlY3VyaXR5JTNEdGxzJTI2c25pJTNEVEcuQ01MaXVzc3NzLmxvc2V5b3VyaXAuY29tJTI2YWxsb3dJbnNlY3VyZSUzRDElMjZ0eXBlJTNEd3MlMjZob3N0JTNEVEcuQ01MaXVzc3NzLmxvc2V5b3VyaXAuY29tJTI2cGF0aCUzRCUyNTJGJTI1M0ZlZCUyNTNEMjU2MCUyM0NGbmF0CnRyb2phbiUzQSUyRiUyRmFhNmRkZDJmLWQxY2YtNGE1Mi1iYTFiLTI2NDBjNDFhNzg1NiU0MDIxOC4xOTAuMjMwLjIwNyUzQTQxMjg4JTNGc2VjdXJpdHklM0R0bHMlMjZzbmklM0RoazEyLmJpbGliaWxpLmNvbSUyNmFsbG93SW5zZWN1cmUlM0QxJTI2dHlwZSUzRHRjcCUyNmhlYWRlclR5cGUlM0Rub25lJTIzSEsKc3MlM0ElMkYlMkZZMmhoWTJoaE1qQXRhV1YwWmkxd2IyeDVNVE13TlRveVJYUlFjVzQyU0ZscVZVNWpTRzlvVEdaVmNFWlJkMjVtYWtORFVUVnRhREZ0U21SRlRVTkNkV04xVjFvNVVERjFaR3RTUzBodVZuaDFielUxYXpGTFdIb3lSbTgyYW5KbmRERTRWelkyYjNCMGVURmxOR0p0TVdwNlprTm1RbUklMjUzRCU0MDg0LjE5LjMxLjYzJTNBNTA4NDElMjNERQoKCiVFOCVBRSVBMiVFOSU5OCU4NSVFOSU5MyVCRSVFNiU4RSVBNSVFNyVBNCVCQSVFNCVCRSU4QiVFRiVCQyU4OCVFNCVCOCU4MCVFOCVBMSU4QyVFNCVCOCU4MCVFNiU5RCVBMSVFOCVBRSVBMiVFOSU5OCU4NSVFOSU5MyVCRSVFNiU4RSVBNSVFNSU4RCVCMyVFNSU4RiVBRiVFRiVCQyU4OSVFRiVCQyU5QQpodHRwcyUzQSUyRiUyRnN1Yi54Zi5mcmVlLmhyJTJGYXV0bw=='))}" id="content">${escapeHTML(content)}</textarea>
								<div class="save-row">
									<button class="save-btn" onclick="saveContent(this)">保存</button>
									<span class="save-status" id="saveStatus"></span>
								</div>
								` : '<p class="muted">请绑定 <strong>变量名称</strong> 为 <strong>KV</strong> 的 KV 命名空间</p>'}
							</section>

							<footer class="foot">
								${decodeURIComponent(atob('dGVsZWdyYW0lMjAlRTQlQkElQTQlRTYlQjUlODElRTclQkUlQTQlMjAlRTYlOEElODAlRTYlOUMlQUYlRTUlQTQlQTclRTQlQkQlQUMlN0UlRTUlOUMlQTglRTclQkElQkYlRTUlOEYlOTElRTclODklOEMhJTNDYnIlM0UKJTNDYSUyMGhyZWYlM0QlMjdodHRwcyUzQSUyRiUyRnQubWUlMkZDTUxpdXNzc3MlMjclM0VodHRwcyUzQSUyRiUyRnQubWUlMkZDTUxpdXNzc3MlM0MlMkZhJTNFJTNDYnIlM0UKLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tJTNDYnIlM0UKZ2l0aHViJTIwJUU5JUExJUI5JUU3JTlCJUFFJUU1JTlDJUIwJUU1JTlEJTgwJTIwU3RhciFTdGFyIVN0YXIhISElM0NiciUzRQolM0NhJTIwaHJlZiUzRCUyN2h0dHBzJTNBJTJGJTJGZ2l0aHViLmNvbSUyRmNtbGl1JTJGQ0YtV29ya2Vycy1TVUIlMjclM0VodHRwcyUzQSUyRiUyRmdpdGh1Yi5jb20lMkZjbWxpdSUyRkNGLVdvcmtlcnMtU1VCJTNDJTJGYSUzRSUzQ2JyJTNFCi0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLSUzQ2JyJTNFCiUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMw=='))}
								<div class="ua">UA: <strong>${safeUserAgent}</strong></div>
							</footer>
						</main>
						<script>
function showToast(msg){let t=document.getElementById('toast');if(!t){ t=document.createElement('div'); t.id='toast'; document.body.appendChild(t); }t.textContent=msg; t.classList.add('show');clearTimeout(t._tm); t._tm=setTimeout(()=>t.classList.remove('show'),1500);}
						function copyToClipboard(text, qrcode) {
						navigator.clipboard.writeText(text).then(() => {
							showToast('已复制到剪贴板');
						}).catch(err => {
							console.error('复制失败:', err);
						});
						const qrcodeDiv = document.getElementById(qrcode);
						qrcodeDiv.innerHTML = '';
						new QRCode(qrcodeDiv, {
							text: text,
							width: 220, // 调整宽度
							height: 220, // 调整高度
							colorDark: "#000000", // 二维码颜色
							colorLight: "#ffffff", // 背景颜色
							correctLevel: QRCode.CorrectLevel.Q, // 设置纠错级别
							scale: 1 // 调整像素颗粒度
						});
					}
						
					if (document.querySelector('.editor')) {
						let timer;
						const textarea = document.getElementById('content');
						const originalContent = textarea.value;
		
						function goBack() {
							const currentUrl = window.location.href;
							const parentUrl = currentUrl.substring(0, currentUrl.lastIndexOf('/'));
							window.location.href = parentUrl;
						}
		
						function replaceFullwidthColon() {
							const text = textarea.value;
							textarea.value = text.replace(/：/g, ':');
						}
						
						function saveContent(button) {
							try {
								const updateButtonText = (step) => {
									button.textContent = \`保存中: \${step}\`;
								};
								// 检测是否为iOS设备
								const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
								
								// 仅在非iOS设备上执行replaceFullwidthColon
								if (!isIOS) {
									replaceFullwidthColon();
								}
								updateButtonText('开始保存');
								button.disabled = true;

								// 获取textarea内容和原始内容
								const textarea = document.getElementById('content');
								if (!textarea) {
									throw new Error('找不到文本编辑区域');
								}

								updateButtonText('获取内容');
								let newContent;
								let originalContent;
								try {
									newContent = textarea.value || '';
									originalContent = textarea.defaultValue || '';
								} catch (e) {
									console.error('获取内容错误:', e);
									throw new Error('无法获取编辑内容');
								}

								updateButtonText('准备状态更新函数');
								const updateStatus = (message, isError = false) => {
									const statusElem = document.getElementById('saveStatus');
									if (statusElem) {
										statusElem.textContent = message;
										statusElem.style.color = isError ? 'red' : '#666';
									}
								};

								updateButtonText('准备按钮重置函数');
								const resetButton = () => {
									button.textContent = '保存';
									button.disabled = false;
								};

								if (newContent !== originalContent) {
									updateButtonText('发送保存请求');
									fetch(window.location.href, {
										method: 'POST',
										body: newContent,
										headers: {
											'Content-Type': 'text/plain;charset=UTF-8'
										},
										cache: 'no-cache'
									})
									.then(response => {
										updateButtonText('检查响应状态');
										if (!response.ok) {
											throw new Error(\`HTTP error! status: \${response.status}\`);
										}
										updateButtonText('更新保存状态');
										const now = new Date().toLocaleString();
										document.title = \`编辑已保存 \${now}\`;
										updateStatus(\`已保存 \${now}\`);
									})
									.catch(error => {
										updateButtonText('处理错误');
										console.error('Save error:', error);
										updateStatus(\`保存失败: \${error.message}\`, true);
									})
									.finally(() => {
										resetButton();
									});
								} else {
									updateButtonText('检查内容变化');
									updateStatus('内容未变化');
									resetButton();
								}
							} catch (error) {
								console.error('保存过程出错:', error);
								button.textContent = '保存';
								button.disabled = false;
								const statusElem = document.getElementById('saveStatus');
								if (statusElem) {
									statusElem.textContent = \`错误: \${error.message}\`;
									statusElem.style.color = 'red';
								}
							}
						}
		
						textarea.addEventListener('blur', saveContent);
						textarea.addEventListener('input', () => {
							clearTimeout(timer);
							timer = setTimeout(saveContent, 5000);
						});
					}

					function toggleNotice() {
						const noticeContent = document.getElementById('noticeContent');
						const noticeToggle = document.getElementById('noticeToggle');
						if (noticeContent.style.display === 'none' || noticeContent.style.display === '') {
							noticeContent.style.display = 'block';
							noticeToggle.textContent = '隐藏访客订阅∧';
						} else {
							noticeContent.style.display = 'none';
							noticeToggle.textContent = '查看访客订阅∨';
						}
					}
			
					// 初始化 noticeContent 的 display 属性
					document.addEventListener('DOMContentLoaded', () => {
						document.getElementById('noticeContent').style.display = 'none';
					});
						</script>
					</body>
				</html>
			`;

		return new Response(html, {
			headers: {
				"Content-Type": "text/html;charset=utf-8",
				"Cache-Control": "no-store",
				"X-Content-Type-Options": "nosniff",
				"Referrer-Policy": "strict-origin-when-cross-origin"
			}
		});
	} catch (error) {
		console.error('处理请求时发生错误:', error);
		return new Response("服务器错误: " + error.message, {
			status: 500,
			headers: { "Content-Type": "text/plain;charset=utf-8" }
		});
	}
}