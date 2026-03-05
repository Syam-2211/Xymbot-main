var commands = [];

function cmd(info, func) {
    var data = info;
    data.function = func;
    commands.push(data);
    return data;
}

module.exports = { cmd, commands };