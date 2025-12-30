"use client";
import { View, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { styles, styles_dropdown } from "@/styles/barang";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button, Snackbar, TextInput } from "react-native-paper";
import {
  filterHargaRaw,
  filterKode,
  filterNama,
  formatRibuan,
} from "@/utils/scripts";
import { Dropdown } from "react-native-element-dropdown";
import axios from "axios";
import { Strings } from "@/constants/strings";

const data = [
  { label: "UNIT", value: "Unit" },
  { label: "PCS", value: "Pcs" },
  { label: "KILOGRAM", value: "Kg" },
];

// buat interface untuk dropdown
interface DropdownItem {
  label: string;
  value: number;
}

export default function BarangEditPage() {
  const { index } = useLocalSearchParams();
  // buat state untuk satuan
  const [value, setValue] = useState(null);
  const router = useRouter();

  // buat useRef untuk focus ke TextInput Kode Barang
  const refFocus = useRef<any>(null);

  // buat state
  const [textKode, setTextKode] = useState("");
  const [textNama, setTextNama] = useState("");
  const [textHarga, setTextHarga] = useState("");
  const [textHargaRaw, setTextHargaRaw] = useState(0);

  const [error, setError] = useState<{
    kode: boolean;
    nama: boolean;
    harga: boolean;
    satuan: boolean;
  }>({
    kode: false,
    nama: false,
    harga: false,
    satuan: false,
  });

  // buat useRef untuk menampilkan respon simpan data
  const messageResponse = useRef("");

  // buat state untuk snackbar
  const [visibleSnackbar, setVisibleSnackbar] = useState(false);

  // buat fungsi untuk hide snackbar
  const hideSnackbar = () => setVisibleSnackbar(false);

  // buat fungsi untuk ambil data (detail data)
  // sesuai dengan slug (id)
  const deatilData = useCallback(async () => {
    try {
      // panggil service get detail data\
      const response = await axios.get(`${Strings.api_barang}/${index}`);
      // jika data barang ditemukan
      if (response.data.barang) {
        // tampilkan data barang
        setTextKode(response.data.barang.kode);
        setTextNama(response.data.barang.nama);
        setTextHarga(formatRibuan(response.data.barang.harga));
        setTextHargaRaw(Number(response.data.barang.harga_raw));
        setValue(response.data.barang.satuan);
      }
      // jika data barang tidak ditemukan
      else {
        // tampilkan pesan
        router.replace("/barang");
      }
    } catch {
      console.log("gagal ambil data");
    }
  }, [index]);

  // tampilkan data dalam useEffect
  useEffect(() => {
    deatilData();
  }, [deatilData]);

  const editData = async () => {};

  // console.log ({id})
  const renderItem = (item: DropdownItem) => {
    return (
      <View style={styles_dropdown.item}>
        <Text style={styles_dropdown.textItem}>{item.label}</Text>
        {item.value === value && (
          <MaterialIcons
            style={styles_dropdown.icon}
            name="check"
            size={24}
            color="black"
          />
        )}
      </View>
    );
  };
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "flex-start",
        backgroundColor: "#fff",
      }}
    >
      {/* area header */}
      <View style={styles.header_area}>
        <MaterialIcons
          name="arrow-back"
          size={24}
          style={styles.back_button}
          onPress={() => {
            router.back();
          }}
        />

        <Text style={styles.header_title}>Ubah Data Barang</Text>
      </View>
      {/* area kode */}
      <TextInput
        label="Kode Barang"
        style={styles.text_input}
        maxLength={15}
        value={textKode}
        ref={refFocus}
        onChangeText={(text) => {
          const result = filterKode(text);
          setTextKode(result);
        }}
      />

      {/* tampilkan error jika kode barang belum diisi */}
      {error.kode && (
        <View style={styles.error_area}>
          <MaterialIcons name="info-outline" size={16} color="#ff0000" />
          <Text style={styles.error}>Kode Barang Harus Diisi !</Text>
        </View>
      )}

      {/* area nama */}
      <TextInput
        label="Nama Barang"
        style={styles.text_input}
        maxLength={50}
        value={textNama}
        onChangeText={(text) => {
          const result = filterNama(text);
          setTextNama(result);
        }}
      />

      {/* tampilkan error jika nama barang belum diisi */}
      {error.nama && (
        <View style={styles.error_area}>
          <MaterialIcons name="info-outline" size={16} color="#ff0000" />
          <Text style={styles.error}>Nama Barang Harus Diisi !</Text>
        </View>
      )}

      {/* area harga */}
      <TextInput
        label="Harga Barang"
        style={styles.text_input}
        maxLength={11}
        value={textHarga}
        keyboardType="number-pad"
        onChangeText={(text) => {
          const result = formatRibuan(text);
          const result_raw = filterHargaRaw(text);
          setTextHarga(result);
          setTextHargaRaw(Number(result_raw));
        }}
      />

      {/* tampilkan error jika harga barang belum diisi */}
      {error.harga && (
        <View style={styles.error_area}>
          <MaterialIcons name="info-outline" size={16} color="#ff0000" />
          <Text style={styles.error}>Harga Barang Harus Diisi !</Text>
        </View>
      )}
      {/* area satuan */}
      <View style={styles.satuan_area}>
        <Dropdown
          style={styles_dropdown.dropdown}
          placeholderStyle={styles_dropdown.placeholderStyle}
          selectedTextStyle={styles_dropdown.selectedTextStyle}
          inputSearchStyle={styles_dropdown.inputSearchStyle}
          iconStyle={styles_dropdown.iconStyle}
          data={data}
          search
          maxHeight={300}
          labelField="label"
          valueField="value"
          placeholder="Pilih Satuan Barang"
          searchPlaceholder="Cari Data"
          value={value}
          onChange={(item) => {
            setValue(item.value);
          }}
          // renderLeftIcon={() => (

          //   <MaterialIcons
          //     style={styles_dropdown.icon}
          //     name="search"
          //     size={24}
          //     color="black"
          //   />
          // )}
          renderItem={renderItem}
        />
      </View>

      {/* tampilkan error jika satuan barang belum diisi */}
      {error.satuan && (
        <View style={styles.error_area}>
          <MaterialIcons name="info-outline" size={16} color="#ff0000" />
          <Text style={styles.error}>Satuan Barang Harus Dipilih !</Text>
        </View>
      )}
      {/* area tombol */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          marginTop: 20,
          gap: 10,
        }}
      >
        <Button icon="check" mode="contained" onPress={editData}>
          Ubah
        </Button>

        <Button icon="close" mode="outlined" onPress={() => router.back()}>
          Batal
        </Button>
      </View>

      {/* area snackbar (respon simpan data) */}
      <Snackbar visible={visibleSnackbar} onDismiss={hideSnackbar}>
        {messageResponse.current}
      </Snackbar>
    </View>
  );
}
