import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pantunislam":
{
              async function AI(content) {
                try {
                  const response = await axios.post('https://ai.siputzx.my.id/', {
                    content,
                    cName: "S-AI",
                    cID: "S-AIbAQ0HcC"
                  });

                  return response.data
                } catch (error) {
                  console.error(error)
                  throw error
                }
              }
              let qe = 'Berikan satu kata-kata pantun Islamic random yang sangat memotivasi, dan menginspirasi, jawab langsung ke intinya!'
              let qo = await AI(qe)
              await replyV1(qo.result)
            }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pantunislam",
  commands: ["pantunislam"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
