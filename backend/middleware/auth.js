function isLoggedIn(req) {
    return Boolean(req.session && req.session.userId);
}

function requireAuthApi(req, res, next) {
    if (!isLoggedIn(req)) {
        return res.status(401).json({
            message: 'Not logged in',
            redirectTo: '/login.html'
        });
    }

    next();
}

function requireAuthPage(req, res, next) {
    if (!isLoggedIn(req)) {
        return res.redirect('/login.html');
    }

    next();
}

function requireOwnUser(req, res, next) {
    if (String(req.session.userId) !== String(req.params.id)) {
        return res.status(403).json({ message: 'Forbidden' });
    }

    next();
}

module.exports = {
    requireAuthApi,
    requireAuthPage,
    requireOwnUser
};
