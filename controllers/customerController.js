const Customer = require("../models/Customer");

exports.createCustomer = async (req, res, next) => {
    try {
        const { name, email, phone, address } = req.body;

        const customer = await Customer.create({
            name,
            email,
            phone,
            address,
            createdBy: req.user.id
        });

        res.status(201).json(customer);

    } catch (error) {
        next(error);
    }
};
exports.getCustomers = async (req, res, next) => {
    try {
        const customers = await Customer.find()
            .sort({ createdAt: -1 });

        res.json({
            count: customers.length,
            customers
        });

    } catch (error) {
        next(error);
    }
};
exports.getCustomer = async (req, res, next) => {
    try {
        const customer = await Customer.findById(
            req.params.id
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.json(customer);

    } catch (error) {
        next(error);
    }
};
exports.updateCustomer = async (req, res, next) => {
    try {
        const { name, email, phone, address } = req.body;

        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            { name, email, phone, address },
            {
                new: true,
                runValidators: true
            }
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.json(customer);

    } catch (error) {
        next(error);
    }
};
exports.deleteCustomer = async (req, res, next) => {
    try {
        const customer = await Customer.findByIdAndDelete(
            req.params.id
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.json({
            message: "Customer deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};