import * as canvafyModule from "canvafy";
//🔰 ©xnalznotdev
// JANGAN MENGUBAH CREDIT DARI SCRIPT INI, JIKA KETAHUAN MAKA AKAN DIKENAKAN SANKSI DAN KONSEKUENSI ©xnalz

const canvafy = (canvafyModule.default ?? canvafyModule)

async function welcomeBanner(avatar, name, subject, type) {

    const background = type === "welcome"
        ? "https://img2.pixhost.to/images/6553/706117100_settomodders.jpg"
        : "https://img2.pixhost.to/images/6553/706117105_settomodders.jpg"

    const banner = await new canvafy.WelcomeLeave()
        .setAvatar(avatar)
        .setBackground("image", background)
        .setTitle("‎")
        .setDescription("‎")
        .setBorder("#2a2e35")
        .setAvatarBorder("#2a2e35")
        .setOverlayOpacity(0.2)
        .build()

    return banner
}

async function promoteBanner() {
    return null
}

export default { welcomeBanner, promoteBanner }