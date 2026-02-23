// Authentication middleware

// Check if user is authenticated
const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.userId) {
        next();
    } else {
        res.status(401).json({ message: 'Unauthorized. Please login.' });
    }
};

// Check if user is a student
const isStudent = (req, res, next) => {
    if (req.session.role === 'student') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Student role required.' });
    }
};

// Check if user is a company
const isCompany = (req, res, next) => {
    if (req.session.role === 'company') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Company role required.' });
    }
};

// Check if user is an admin
const isAdmin = (req, res, next) => {
    if (req.session.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Admin role required.' });
    }
};

module.exports = {
    isAuthenticated,
    isStudent,
    isCompany,
    isAdmin
};
