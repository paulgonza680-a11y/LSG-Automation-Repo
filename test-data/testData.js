export const paymentValidation = {
    PFC_ACTIVE: {
        paymentType: 'PFC',
        expectedEvents: [
            {
                status: 'A',
                pairingStatus: 'U'
            },
            {
                status: 'A',
                pairingStatus: 'P'
            }
        ]
    },

    PFC_UNPAIRED: {
        paymentType: 'PFC',
        expectedEvents: [
            {
                status: 'A',
                pairingStatus: 'U'
            }
        ]
    },

    PFC_CANCELLEDPAIR: {
        paymentType: 'PFC',
        expectedEvents: [
            {
                status: 'C',
                pairingStatus: 'P'
            }
        ]
    },
    PFC_CANCELLEDUNPAIR: {
        paymentType: 'PFC',
        expectedEvents: [
            {
                status: 'C',
                pairingStatus: 'U'
            }
        ]
    },

    IB: {
        paymentType: 'IB',
        expectedEvents: [
            {
                status: 'A',
                pairingStatus: 'P'
            }
        ]
    },

    COM: {
        paymentType: 'COM',
        expectedEvents: [
            {
                status: 'A',
                pairingStatus: 'P'
            }
        ]
    },

    REW: {
        paymentType: 'REW',
        expectedEvents: [
            {
                status: 'A',
                pairingStatus: 'P'
            }
        ]
    }, 

    GP: {
        paymentType: 'GP',
        expectedEvents: [
            {
                status: 'A',
                pairingStatus: 'P'
            }
        ]
    },

    CONS: {
        paymentType: 'CONS',
        expectedEvents: [
            {
                status: 'A',
                pairingStatus: 'P'
            }
        ]
    },

    SU: {
        paymentType: 'SU',
        expectedEvents: [
            {
                status: 'A',
                pairingStatus: 'P'
            }
        ]
    },

    PFC_CANCELLED_UNP: {
        transaction: 'CanUnp'
    },

    PFC_CANCELLED_PAIR: {
        transaction: 'CanPair'
    }
};