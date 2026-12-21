import dotenv from 'dotenv';

dotenv.config();

export const config = {
    urls: {
        baseUrlPIF: process.env.BASE_URLPIF,
        baseUrlCOMA: process.env.BASE_URLCOMA,
        baseUrlAccessToken: process.env.BASE_URLTOKENCOMA,
        baseUrlIsGetInstallSche: process.env.BASE_URLISGETINSTALLSCHE,
        baseUrlHosel: process.env.BASE_URLBSLHOSEL,
        baseUrlKafka: process.env.BASE_URLKAFKA
    },
    contract:{
        contractIdSigned: process.env.CONTRACTIDSIGNED,
        contractIdActive: process.env.CONTRACTIDACTIVE,
        contractIdPaid_off: process.env.CONTRACTIDPAID_OFF,
        contractIdWritten_off: process.env.CONTRACTIDWRITTEN_OFF,
        contractCode: process.env.CONTRACTCODE,
        contractNumRel: process.env.CONTRACTNUM_REL,
        contractNumSai: process.env.CONTRACTNUM_SAI,
        contractCode_Inv: process.env.CONTRACTCODE_INV,
        pfc_unpaired: process.env.PFC_UNPAIRED,
        pfc_cancelled: process.env.PFC_CANCELLED,
        pfc_cancelledUnp: process.env.PFC_CANCELLEDUNP,
        customerId: process.env.CUSTOMERID.split(',')// to handle multiple customerId kaya may split
    },
    uAccount:{
        usernamepif: process.env.USERNAMEPIF,
        passwordpif: process.env.PASSWORDPIF,
        usernamecoma: process.env.USERNAMECOMA,
        passwordcoma: process.env.PASSWORDCOMA,
        usernamehosel: process.env.USERNAMEHOSEL,
        passwordhosel: process.env.PASSWORDHOSEL,
        usernameKafka: process.env.USERNAMEKAFKA,
        passwordKafka: process.env.PASSWORDKAFKA
    },
    authorization: process.env.AUTHORIZATION,
    cookie: process.env.COOKIE,
    partyId: process.env.PARTY_ID,
    invalidFormatCUID: process.env.INVALID_FORMAT_CUID,
    inActiveCustomerId: process.env.INACTIVE_CUSTOMER_ID,
    prospectId: process.env.PROSPECT_ID,
    applicantId: process.env.APPLICANT_ID,
    repayChannelHSL: process.env.REPAYCHANEL_HSL.split(','),
    paymentTypeValue: process.env.PAYMENTTYPE.split(',')
};

console.log('ENV URL:', process.env.BASE_URLBSLHOSEL);