import React, { useState } from "react";
import { useModulesManager, useTranslations, Autocomplete, useGraphqlQuery } from "@openimis/fe-core";

const catchmentLabel = (catchment) =>
  catchment ? [catchment.code, catchment.name].filter(Boolean).join(" - ") : "";

const CatchmentPicker = (props) => {
  const {
    onChange,
    readOnly,
    required,
    multiple,
    withLabel = true,
    withPlaceholder,
    value,
    label,
    placeholder,
    district,
  } = props;

  const modulesManager = useModulesManager();
  const { formatMessage } = useTranslations("location", modulesManager);
  const [search, setSearch] = useState("");

  const { data, isLoading, error } = useGraphqlQuery(
    `
    query CatchmentPicker ($search: String, $districtUuid: String) {
      catchments(
        first: 20,
        search: $search,
        districtUuid: $districtUuid,
        orderBy: ["name"]
      ) {
        edges {
          node {
            id
            uuid
            code
            name
          }
        }
      }
    }
  `,
    { search, districtUuid: district?.uuid },
    { skip: !district?.uuid },
  );

  return (
    <Autocomplete
      multiple={multiple}
      required={required}
      placeholder={placeholder ?? formatMessage("CatchmentPicker.placeholder")}
      label={label ?? formatMessage("CatchmentPicker.label")}
      error={error}
      withLabel={withLabel}
      withPlaceholder={withPlaceholder}
      readOnly={readOnly || !district?.uuid}
      options={data?.catchments?.edges.map((edge) => edge.node) ?? []}
      isLoading={isLoading}
      value={value}
      getOptionLabel={catchmentLabel}
      onChange={(option) => onChange(option, catchmentLabel(option))}
      onInputChange={setSearch}
    />
  );
};

export default CatchmentPicker;
