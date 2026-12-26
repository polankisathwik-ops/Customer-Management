const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth");
const authorize = require("../middleware/authorize");

const {
    createCustomer,
    getCustomers,
    getCustomer,
    updateCustomer,
    deleteCustomer
} = require("../controllers/customerController");

// All customer routes require a valid JWT token
router.use(protect);


router.route("/")
    .get(getCustomers)
    .post(
        authorize("admin", "manager", "staff"),
        createCustomer
    );



router.route("/:id")
    .get(getCustomer)
    .put(
        authorize("admin", "manager", "staff", "support"),
        updateCustomer
    )
    .delete(
        authorize("admin", "manager", "staff"),
        deleteCustomer
    );

module.exports = router;