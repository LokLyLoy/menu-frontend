import React from 'react';
import {fetchServiceData} from "../../../lib/api/service";

const Page = async () => {
    let data;

    try {
        data = await fetchServiceData();
    } catch (error) {
        console.error(error);
        return <div>Could not load data from the server.</div>;
    }

    return (
        <div>
            <h1>Service List</h1>
            <pre>{JSON.stringify(data, null, 2)}</pre>

            <p>{data.map(service => (
                <p key={service.id}>{service.name}</p>
            ))}</p>

        </div>
    );
};

export default Page;