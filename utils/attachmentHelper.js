export class AttachmentHelper {

    static attachApiDetails(
        testInfo,
        response,
        responseBody,
        requestHeaders = {}
    ) {

        // testInfo.attach(
        //     'API Request Response',
        //     {
        //         body: JSON.stringify(
        //             {
        //                 method: 'GET',
        //                 endpoint: response.url(),
        //                 statusCode: response.status(),
        //                 requestHeaders,
        //                 responseHeaders: response.headers(),
        //                 responseBody
        //             },
        //             null,
        //             2
        //         ),
        //         contentType: 'application/json'
        //     }
        // );

    }

}