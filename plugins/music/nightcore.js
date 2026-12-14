import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nightcore":
{

				try {
					let set
					if(/bass/.test(command)) set = '-af equalizer=f=54:width_type=o:width=2:g=20'
					if (/blown/.test(command)) set = '-af acrusher=.1:1:64:0:log'
					if (/deep/.test(command)) set = '-af atempo=4/4,asetrate=44500*2/3'
					if (/earrape/.test(command)) set = '-af volume=12'
					if (/fast/.test(command)) set = '-filter:a "atempo=1.63,asetrate=44100"'
					if (/fat/.test(command)) set = '-filter:a "atempo=1.6,asetrate=22100"'
					if (/nightcore/.test(command)) set = '-filter:a atempo=1.06,asetrate=44100*1.25'
					if (/reverse/.test(command)) set = '-filter_complex "areverse"'
					if (/robot/.test(command)) set = '-filter_complex "afftfilt=real=\\'hypot(re,im)*sin(0)\\':imag=\\'hypot(re,im)*cos(0)\\':win_size=512:overlap=0.75"'
					if (/slow/.test(command)) set = '-filter:a "atempo=0.7,asetrate=44100"'
					if (/smooth/.test(command)) set = '-filter:v "minterpolate=\\'mi_mode=mci:mc_mode=aobmc:vsbmc=1:fps=120\\'"'
					if (/tupai/.test(command)) set = '-filter:a "atempo=0.5,asetrate=65100"'
					if (/audio/.test(mime)) {
						await conn.sendMessage(m.chat, {
							react: {
								text: "⏱️",
								key: m.key,
							}
						})
						let media = await conn.downloadAndSaveMediaMessage(quoted)
						let ran = getRandom('.mp3')
						exec(\`ffmpeg -i \${media} \${set} \${ran}\`, (err, stderr, stdout) => {
							fs.unlinkSync(media)
							if (err) return replyV1(err)
							let buff = fs.readFileSync(ran)
							conn.sendMessage(m.chat, {
								audio: buff,
								mimetype: 'audio/mpeg'
							}, {
								quoted: qtoko
							})
							fs.unlinkSync(ran)
						})
					} else await replyV1(\`Balas audio yang ingin diubah dengan caption *\${cmd}*\`)
				} catch (error) {

				}
			}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nightcore",
  commands: ["nightcore"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
