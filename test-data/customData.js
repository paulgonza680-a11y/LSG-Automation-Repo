import dotenv from 'dotenv';

dotenv.config();

export const customDataCustomerId = { 
    customerId: process.env.CUSTOMERID.split(','), // nilagya ko yun customerId sa dito 
    partyId: process.env.PARTY_ID.split(',')
};